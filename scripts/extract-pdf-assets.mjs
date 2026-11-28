import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { Buffer } from 'node:buffer';
import zlib from 'node:zlib';
import { launchBrowserSession } from './lib/cdp.mjs';

const ROOT = process.cwd();
const PDF_PATH = path.join(ROOT, 'references', 'PAULA M.MIOTTO.pdf');
const OUT_ROOT = path.join(ROOT, 'public', 'assets');

// --- Minimal PNG Encoder (RGBA & RGB, 8-bit) ---
const CRC_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    tbl[n] = c >>> 0;
  }
  return tbl;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function encodePng(width, height, channels, pixelBuf) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = channels === 4 ? 6 : 2; // 6 = RGBA, 2 = RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * channels;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const dst = y * (stride + 1);
    raw[dst] = 0; // filter: None
    pixelBuf.copy(raw, dst + 1, y * stride, (y + 1) * stride);
  }

  const compressed = zlib.deflateSync(raw, { level: 6 });
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// --- Deterministic PDF Object & Stream Reader ---
function parsePdf(pdfBuffer) {
  const str = pdfBuffer.toString('latin1');
  const objRegex = /(?:^|[\r\n])(\d+)\s+(\d+)\s+obj\b/g;
  const matches = [];
  let m;
  while ((m = objRegex.exec(str)) !== null) {
    matches.push({ id: Number(m[1]), pos: m.index, headerEnd: m.index + m[0].length });
  }
  const objs = new Map();
  for (let i = 0; i < matches.length; i += 1) {
    const start = matches[i].headerEnd;
    const end = i + 1 < matches.length ? matches[i + 1].pos : pdfBuffer.length;
    objs.set(matches[i].id, { start, end });
  }

  function getObjHead(id, maxLen = 6000) {
    const o = objs.get(id);
    return o ? str.slice(o.start, Math.min(o.end, o.start + maxLen)) : '';
  }

  function getStream(id) {
    const o = objs.get(id);
    if (!o) throw new Error(`PDF object ${id} not found`);
    const head = str.slice(o.start, Math.min(o.end, o.start + 4096));
    const sIdx = head.indexOf('stream');
    if (sIdx === -1) throw new Error(`PDF object ${id} has no stream`);
    const dict = head.slice(0, sIdx);
    let ds = o.start + sIdx + 6;
    if (pdfBuffer[ds] === 13 && pdfBuffer[ds + 1] === 10) ds += 2;
    else if (pdfBuffer[ds] === 10) ds += 1;

    let len = null;
    const lmDirect = dict.match(/\/Length\s+(\d+)(?!\s+\d+\s+R)/);
    const lmRef = dict.match(/\/Length\s+(\d+)\s+0\s+R/);
    if (lmDirect) {
      len = Number(lmDirect[1]);
    } else if (lmRef) {
      const refText = getObjHead(Number(lmRef[1]), 128).trim();
      const lengthMatch = refText.match(/^\d+/);
      if (!lengthMatch) {
        throw new Error(`Invalid indirect /Length reference ${lmRef[1]} for PDF object ${id}`);
      }
      len = Number(lengthMatch[0]);
    }
    let raw;
    if (len !== null) {
      raw = pdfBuffer.subarray(ds, ds + len);
    } else {
      const endIdx = str.indexOf('endstream', ds);
      if (endIdx === -1) {
        throw new Error(`Missing endstream marker for PDF object ${id}`);
      }
      raw = pdfBuffer.subarray(ds, endIdx);
    }
    const isFlate = /\/FlateDecode/.test(dict);
    const data = isFlate ? zlib.inflateSync(raw) : Buffer.from(raw);
    return { dict, data, isFlate };
  }

  // Locate root Pages /Kids list (27 pages)
  let pages = [];
  for (const [, { start, end }] of objs) {
    const txt = str.slice(start, Math.min(end, start + 2500));
    if (/\/Type\s*\/Pages\b/.test(txt) && /\/Kids\s*\[/.test(txt)) {
      const km = txt.match(/\/Kids\s*\[([^\]]+)\]/);
      if (km) {
        const refs = [...km[1].matchAll(/(\d+)\s+0\s+R/g)].map((r) => Number(r[1]));
        if (refs.length > pages.length) pages = refs;
      }
    }
  }

  function getPageXObjects(pageNumber) {
    const pid = pages[pageNumber - 1];
    const pt = getObjHead(pid);
    let resTxt = pt;
    const rm = pt.match(/\/Resources\s+(\d+)\s+0\s+R/);
    if (rm) resTxt = getObjHead(Number(rm[1]));
    let xobjTxt = '';
    const xmInline = resTxt.match(/\/XObject\s*<<([^>]+)>>/);
    const xmRef = resTxt.match(/\/XObject\s+(\d+)\s+0\s+R/);
    if (xmInline) xobjTxt = xmInline[1];
    else if (xmRef) xobjTxt = getObjHead(Number(xmRef[1]));
    const map = new Map();
    for (const [, name, oidStr] of xobjTxt.matchAll(/\/(X\d+)\s+(\d+)\s+0\s+R/g)) {
      map.set(name, Number(oidStr));
    }
    return map;
  }

  function getPageCrops(pageNumber) {
    const pid = pages[pageNumber - 1];
    const pt = getObjHead(pid);
    const cRef = pt.match(/\/Contents\s+(\d+)\s+0\s+R/);
    if (!cRef) return new Map();
    const s = getStream(Number(cRef[1])).data.toString('latin1');
    const crops = new Map();
    const re =
      /([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s+re\s+W\*?\s+n(?:(?!\bq\b)[\s\S])*?q\s+([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s+cm[\s\S]{0,200}?\/(X\d+)\s+Do/g;
    let bm;
    while ((bm = re.exec(s)) !== null) {
      const cx = Number(bm[1]);
      const cy = Number(bm[2]);
      const cw = Number(bm[3]);
      const ch = Number(bm[4]);
      const a = Number(bm[5]);
      const d = Number(bm[8]);
      const e = Number(bm[9]);
      const f = Number(bm[10]);
      const xname = bm[11];
      if (Math.abs(cw - 6000) < 5 && Math.abs(ch - 3375) < 5) continue;
      const ix0 = Math.min(e, e + a);
      const ix1 = Math.max(e, e + a);
      const iy0 = Math.min(f, f + d);
      const iy1 = Math.max(f, f + d);
      const x0 = Math.max(0, (cx - ix0) / (ix1 - ix0));
      const x1 = Math.min(1, (cx + cw - ix0) / (ix1 - ix0));
      const y0 = Math.max(0, (cy - iy0) / (iy1 - iy0));
      const y1 = Math.min(1, (cy + ch - iy0) / (iy1 - iy0));
      if (x0 > 0.015 || x1 < 0.985 || y0 > 0.015 || y1 < 0.985) {
        crops.set(xname, { x0, x1, y0, y1 });
      }
    }
    return crops;
  }

  function extractImageObject(objId) {
    const { dict, data } = getStream(objId);
    const width = Number((dict.match(/\/Width\s+(\d+)/) || [])[1]);
    const height = Number((dict.match(/\/Height\s+(\d+)/) || [])[1]);
    const filter = (dict.match(/\/Filter\s*\/(\w+)/) || [])[1];
    const smaskMatch = dict.match(/\/SMask\s+(\d+)\s+0\s+R/);
    let alpha = null;
    if (smaskMatch) {
      alpha = getStream(Number(smaskMatch[1])).data;
    }
    return { objId, width, height, filter, data, alpha };
  }

  return { pages, getObjHead, getStream, getPageXObjects, getPageCrops, extractImageObject };
}

function buildCroppedPng(img, crop = null) {
  const { width, height, data, alpha } = img;
  const channels = alpha ? 4 : 3;
  const x0 = crop ? Math.max(0, Math.floor(crop.x0 * width)) : 0;
  const x1 = crop ? Math.min(width, Math.ceil(crop.x1 * width)) : width;
  const y0 = crop ? Math.max(0, Math.floor(crop.y0 * height)) : 0;
  const y1 = crop ? Math.min(height, Math.ceil(crop.y1 * height)) : height;
  const outW = Math.max(1, x1 - x0);
  const outH = Math.max(1, y1 - y0);

  const out = Buffer.alloc(outW * outH * channels);
  for (let y = 0; y < outH; y += 1) {
    const sy = y0 + y;
    for (let x = 0; x < outW; x += 1) {
      const sx = x0 + x;
      const srcRgb = (sy * width + sx) * 3;
      const dst = (y * outW + x) * channels;
      out[dst] = data[srcRgb];
      out[dst + 1] = data[srcRgb + 1];
      out[dst + 2] = data[srcRgb + 2];
      if (alpha) {
        out[dst + 3] = alpha[sy * width + sx];
      }
    }
  }
  return { buffer: encodePng(outW, outH, channels, out), width: outW, height: outH, hasAlpha: Boolean(alpha) };
}

// Explicit mapping matching docs/CONTENT.md §4
const EXTRACTION_MAP = [
  // Cartela I/26 (p. 3, 5)
  { page: 3, xobj: 'X4', out: 'cartela-i26/moodboard-clarice.png' },
  { page: 5, xobj: 'X4', out: 'cartela-i26/cartela-pantone.png', applyCrop: true },

  // Coleção Cápsula O-I 27 (p. 6-11)
  { page: 6, xobj: 'X6', out: 'colecao-oi27/moodboard-diesel.jpg' },
  { page: 6, xobj: 'X4', out: 'colecao-oi27/denim-ref.jpg' },
  { page: 8, xobj: 'X4', out: 'colecao-oi27/look-01-croqui.png', applyCrop: true },
  { page: 8, xobj: 'X7', out: 'colecao-oi27/look-01-tecido-1.jpg' },
  { page: 8, xobj: 'X8', out: 'colecao-oi27/look-01-tecido-2.jpg' },
  { page: 8, xobj: 'X9', out: 'colecao-oi27/look-01-tecnico.jpg', applyCrop: true },
  { page: 9, xobj: 'X4', out: 'colecao-oi27/look-02-croqui.png', applyCrop: true },
  { page: 9, xobj: 'X7', out: 'colecao-oi27/look-02-tecido-1.jpg' },
  { page: 9, xobj: 'X8', out: 'colecao-oi27/look-02-tecnico.jpg', applyCrop: true },
  { page: 10, xobj: 'X4', out: 'colecao-oi27/look-03-croqui.png', applyCrop: true },
  { page: 10, xobj: 'X7', out: 'colecao-oi27/look-03-tecido-1.jpg' },
  { page: 10, xobj: 'X8', out: 'colecao-oi27/look-03-tecido-2.jpg' },
  { page: 10, xobj: 'X9', out: 'colecao-oi27/look-03-tecnico.jpg', applyCrop: true },
  { page: 11, xobj: 'X4', out: 'colecao-oi27/look-04-croqui.png', applyCrop: true },
  { page: 11, xobj: 'X7', out: 'colecao-oi27/look-04-tecido-1.jpg' },
  { page: 11, xobj: 'X8', out: 'colecao-oi27/look-04-tecido-2.jpg' },
  { page: 11, xobj: 'X13', out: 'colecao-oi27/look-04-miniatura.png' },

  // Fiore D' Estate (p. 12-17)
  { page: 12, xobj: 'X4', out: 'fiore-destate/cetim-ref.jpg' },
  { page: 12, xobj: 'X6', out: 'fiore-destate/flor-azul.png', applyCrop: true },
  { page: 12, xobj: 'X11', out: 'fiore-destate/moodboard-verao.jpg', applyCrop: true },
  { page: 14, xobj: 'X5', out: 'fiore-destate/look-01-croqui.png', applyCrop: true },
  { page: 14, xobj: 'X8', out: 'fiore-destate/look-01-tecido-1.jpg' },
  { page: 14, xobj: 'X9', out: 'fiore-destate/look-01-tecido-2.jpg' },
  { page: 14, xobj: 'X10', out: 'fiore-destate/look-01-tecnico.png', applyCrop: true },
  { page: 15, xobj: 'X5', out: 'fiore-destate/look-02-croqui.png', applyCrop: true },
  { page: 15, xobj: 'X8', out: 'fiore-destate/look-02-tecido-1.jpg' },
  { page: 15, xobj: 'X9', out: 'fiore-destate/look-02-tecido-2.jpg' },
  { page: 15, xobj: 'X10', out: 'fiore-destate/look-02-tecnico.png', applyCrop: true },
  { page: 16, xobj: 'X8', out: 'fiore-destate/look-03-croqui.png' },
  { page: 16, xobj: 'X4', out: 'fiore-destate/look-03-tecido-1.jpg' },
  { page: 16, xobj: 'X6', out: 'fiore-destate/look-03-tecido-2.jpg', applyCrop: true },
  { page: 16, xobj: 'X7', out: 'fiore-destate/look-03-tecido-3.jpg' },
  { page: 16, xobj: 'X10', out: 'fiore-destate/look-03-tecnico.png', applyCrop: true },
  { page: 17, xobj: 'X7', out: 'fiore-destate/look-04-croqui.png' }, // Transparent SMask version
  { page: 17, xobj: 'X4', out: 'fiore-destate/look-04-tecido-1.jpg' },
  { page: 17, xobj: 'X6', out: 'fiore-destate/look-04-tecido-2.jpg' },
  { page: 17, xobj: 'X9', out: 'fiore-destate/look-04-tecnico.png', applyCrop: true },

  // Lookbook Cover (p. 18)
  { page: 18, xobj: 'X4', out: 'fiore-destate/lookbook/capa.png' },

  // Raízes Vivas (p. 21-22)
  { page: 21, xobj: 'X4', out: 'raizes-vivas/ref-editorial.jpg' },
  { page: 21, xobj: 'X6', out: 'raizes-vivas/grafismo-terracota.jpg', applyCrop: true },
  { page: 21, xobj: 'X7', out: 'raizes-vivas/simbolos-adinkra.png', applyCrop: true },
  { page: 21, xobj: 'X9', out: 'raizes-vivas/arvore-espiral.png', applyCrop: true },
  { page: 22, xobj: 'X4', out: 'raizes-vivas/croqui.png' },
  { page: 22, xobj: 'X7', out: 'raizes-vivas/tecido-algodao-cru.jpg' },
  { page: 22, xobj: 'X10', out: 'raizes-vivas/figuras-estilizadas.png' },
  { page: 22, xobj: 'X12', out: 'raizes-vivas/peca-manequim.jpg' },

  // Acessórios (p. 23-26)
  { page: 23, xobj: 'X4', out: 'acessorios/alegria-ilustra-vichy.png', applyCrop: true },
  { page: 23, xobj: 'X7', out: 'acessorios/alegria-ilustra-azul.png', applyCrop: true },
  { page: 23, xobj: 'X9', out: 'acessorios/alegria-tecido-1.jpg' },
  { page: 23, xobj: 'X10', out: 'acessorios/alegria-tecido-2.jpg' },
  {
    page: 23,
    xobj: 'X11',
    out: 'acessorios/alegria-entrega-rosto-tampado.jpg',
    // Exact vector circle from PDF p. 23 mapped to 720x960 image coordinates:
    // Color: .6353 .6157 .7529 rg -> #A29DC0
    privacyCircle: { cx: 536.76, cy: 227.4, r: 124.89, color: '#A29DC0' },
  },
  { page: 24, xobj: 'X4', out: 'acessorios/bucket-manequim.jpg' },
  { page: 24, xobj: 'X6', out: 'acessorios/bucket-tecido-1.jpg' },
  { page: 24, xobj: 'X7', out: 'acessorios/bucket-tecido-2.jpg' },
  { page: 24, xobj: 'X8', out: 'acessorios/bucket-editorial.jpg' },
  { page: 25, xobj: 'X4', out: 'acessorios/ciao-produto.png' },
  { page: 25, xobj: 'X7', out: 'acessorios/ciao-tecido.jpg' },
  { page: 25, xobj: 'X8', out: 'acessorios/ciao-editorial.jpg' },
  { page: 26, xobj: 'X4', out: 'acessorios/courino-produto.png', applyCrop: true },
  { page: 26, xobj: 'X7', out: 'acessorios/courino-tecido.jpg' },
  { page: 26, xobj: 'X8', out: 'acessorios/courino-editorial.jpg' },
];

async function processJpegsWithCanvas(jobs) {
  if (jobs.length === 0) return;
  const cdp = await launchBrowserSession({ viewport: { width: 1280, height: 960 } });
  try {
    for (const job of jobs) {
      const b64 = job.rawJpeg.toString('base64');
      const outDataUrl = await cdp.callFunction(
        async (base64Jpeg, crop, privacyCircle) => {
          const img = new Image();
          await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = () => reject(new Error('Failed to decode JPEG in canvas'));
            img.src = `data:image/jpeg;base64,${base64Jpeg}`;
          });
          const sx = crop ? Math.max(0, Math.floor(crop.x0 * img.naturalWidth)) : 0;
          const sy = crop ? Math.max(0, Math.floor(crop.y0 * img.naturalHeight)) : 0;
          const sw = crop
            ? Math.max(1, Math.ceil(crop.x1 * img.naturalWidth) - sx)
            : img.naturalWidth;
          const sh = crop
            ? Math.max(1, Math.ceil(crop.y1 * img.naturalHeight) - sy)
            : img.naturalHeight;

          const canvas = document.createElement('canvas');
          canvas.width = sw;
          canvas.height = sh;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

          if (privacyCircle) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(privacyCircle.cx - sx, privacyCircle.cy - sy, privacyCircle.r, 0, Math.PI * 2);
            ctx.fillStyle = privacyCircle.color;
            ctx.fill();
            ctx.restore();
          }

          return canvas.toDataURL('image/jpeg', 0.96);
        },
        b64,
        job.crop || null,
        job.privacyCircle || null
      );

      const base64Out = outDataUrl.replace(/^data:image\/jpeg;base64,/, '');
      const outBuf = Buffer.from(base64Out, 'base64');
      fs.mkdirSync(path.dirname(job.destPath), { recursive: true });
      fs.writeFileSync(job.destPath, outBuf);
      console.log(`  [CANVAS JPG] ${job.out} (${outBuf.length} B)`);
    }
  } finally {
    await cdp.close();
  }
}

async function main() {
  if (!fs.existsSync(PDF_PATH)) {
    throw new Error(`PDF not found at ${PDF_PATH}`);
  }
  const pdfBuf = fs.readFileSync(PDF_PATH);
  const pdf = parsePdf(pdfBuf);
  if (pdf.pages.length !== 27) {
    throw new Error(`Expected 27 pages, found ${pdf.pages.length}`);
  }

  fs.mkdirSync(OUT_ROOT, { recursive: true });

  const pageXObjCache = new Map();
  const pageCropCache = new Map();
  const canvasJobs = [];
  let writtenCount = 0;

  for (const item of EXTRACTION_MAP) {
    if (!pageXObjCache.has(item.page)) {
      pageXObjCache.set(item.page, pdf.getPageXObjects(item.page));
      pageCropCache.set(item.page, pdf.getPageCrops(item.page));
    }
    const objId = pageXObjCache.get(item.page).get(item.xobj);
    if (!objId) {
      throw new Error(`Missing ${item.xobj} on page ${item.page} for ${item.out}`);
    }
    const img = pdf.extractImageObject(objId);
    const crop = item.applyCrop ? pageCropCache.get(item.page).get(item.xobj) || null : null;
    const destPath = path.join(OUT_ROOT, item.out);
    fs.mkdirSync(path.dirname(destPath), { recursive: true });

    if (img.filter === 'DCTDecode') {
      if (crop || item.privacyCircle) {
        canvasJobs.push({
          out: item.out,
          destPath,
          rawJpeg: img.data,
          crop,
          privacyCircle: item.privacyCircle || null,
        });
      } else {
        fs.writeFileSync(destPath, img.data);
        console.log(`  [RAW JPG]    ${item.out} (${img.width}x${img.height}, ${img.data.length} B)`);
      }
      writtenCount += 1;
    } else if (img.filter === 'FlateDecode') {
      const png = buildCroppedPng(img, crop);
      fs.writeFileSync(destPath, png.buffer);
      console.log(
        `  [PNG${png.hasAlpha ? '+RGBA' : '     '}] ${item.out} (${png.width}x${png.height}, ${png.buffer.length} B)`
      );
      writtenCount += 1;
    } else {
      throw new Error(`Unsupported filter ${img.filter} for ${item.out}`);
    }
  }

  // Deduplicate Lookbook photos from pages 19 & 20 by SHA-1
  const seenHashes = new Set();
  let lbIndex = 1;
  for (const pNum of [19, 20]) {
    const forms = pdf.getPageXObjects(pNum);
    for (const [, formObjId] of forms) {
      const ft = pdf.getObjHead(formObjId);
      for (const [, , innerObjStr] of ft.matchAll(/\/(X\d+)\s+(\d+)\s+0\s+R/g)) {
        const innerId = Number(innerObjStr);
        const it = pdf.getObjHead(innerId);
        if (!/\/Subtype\s*\/Image/.test(it)) continue;
        const img = pdf.extractImageObject(innerId);
        const sha1 = crypto.createHash('sha1').update(img.data).digest('hex');
        if (seenHashes.has(sha1)) continue;
        seenHashes.add(sha1);
        const outRel = `fiore-destate/lookbook/editorial-${String(lbIndex).padStart(2, '0')}.jpg`;
        const destPath = path.join(OUT_ROOT, outRel);
        fs.mkdirSync(path.dirname(destPath), { recursive: true });
        fs.writeFileSync(destPath, img.data);
        console.log(
          `  [LOOKBOOK]   ${outRel} (${img.width}x${img.height}, sha1=${sha1.slice(0, 8)}, ${img.data.length} B)`
        );
        lbIndex += 1;
        writtenCount += 1;
      }
    }
  }

  if (lbIndex - 1 !== 11) {
    throw new Error(`Expected 11 unique lookbook photos, extracted ${lbIndex - 1}`);
  }

  await processJpegsWithCanvas(canvasJobs);
  console.log(`\nExtraction complete: ${writtenCount} assets written to public/assets/.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
