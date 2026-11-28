import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import process from 'node:process';
import { Buffer } from 'node:buffer';
import zlib from 'node:zlib';

export function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : null;
      server.close((err) => {
        if (err) reject(err);
        else if (!port) reject(new Error('Failed to allocate ephemeral port'));
        else resolve(port);
      });
    });
  });
}

export async function waitForHttpReady(url, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  let lastErr = null;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url, { redirect: 'manual' });
      if (res.status >= 200 && res.status < 400) {
        return;
      }
      lastErr = new Error(`HTTP ${res.status} from ${url}`);
    } catch (err) {
      lastErr = err;
    }
    await new Promise((r) => setTimeout(r, 120));
  }
  throw new Error(`Timed out waiting for ${url}: ${lastErr?.message || 'unknown error'}`);
}

export async function startVitePreview({ rootDir }) {
  const viteBin = path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js');
  if (!fs.existsSync(viteBin)) {
    throw new Error(`Vite binary not found at ${viteBin}`);
  }
  const distIndex = path.join(rootDir, 'dist', 'index.html');
  if (!fs.existsSync(distIndex)) {
    throw new Error(`dist/index.html not found at ${distIndex}. Run "npm run build" first.`);
  }

  const port = await getFreePort();
  const url = `http://127.0.0.1:${port}/`;

  const proc = spawn(
    process.execPath,
    [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'],
    {
      cwd: rootDir,
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    }
  );

  let stderrBuf = '';
  let exited = false;
  let exitCode = null;
  proc.stderr.on('data', (chunk) => {
    stderrBuf += chunk.toString();
  });
  proc.on('exit', (code) => {
    exited = true;
    exitCode = code;
  });

  try {
    const deadline = Date.now() + 15000;
    while (Date.now() < deadline) {
      if (exited) {
        throw new Error(`vite preview exited early with code ${exitCode}: ${stderrBuf}`);
      }
      try {
        const res = await fetch(url);
        if (res.ok) {
          break;
        }
      } catch {
        // Server still starting
      }
      await new Promise((r) => setTimeout(r, 120));
    }
    await waitForHttpReady(url, 3000);
  } catch (err) {
    if (!exited) {
      proc.kill('SIGKILL');
    }
    throw err;
  }

  return {
    url,
    async stop() {
      if (!exited) {
        proc.kill('SIGKILL');
        await new Promise((resolve) => {
          const timer = setTimeout(resolve, 1500);
          proc.once('exit', () => {
            clearTimeout(timer);
            resolve();
          });
        });
      }
    },
  };
}

// --- Pure-JS PNG & Baseline JPEG Fixture Generators for --self-test ---

const CRC_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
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

function makePngChunk(type, data) {
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

export function encodePngRgba(width, height, rgbaPixels) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0; // filter None
    rgbaPixels.copy(raw, rowStart + 1, y * stride, (y + 1) * stride);
  }

  const compressed = zlib.deflateSync(raw);
  return Buffer.concat([
    signature,
    makePngChunk('IHDR', ihdr),
    makePngChunk('IDAT', compressed),
    makePngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// Standard JPEG ZigZag & ITU-T T.81 Huffman tables
const ZIGZAG = [
  0, 1, 5, 6, 14, 15, 27, 28,
  2, 4, 7, 13, 16, 26, 29, 42,
  3, 8, 12, 17, 25, 30, 41, 43,
  9, 11, 18, 24, 31, 40, 44, 53,
  10, 19, 23, 32, 39, 45, 52, 54,
  20, 22, 33, 38, 46, 51, 55, 60,
  21, 34, 37, 47, 50, 56, 59, 61,
  35, 36, 48, 49, 57, 58, 62, 63,
];

const STD_DC_LUM_NRCODES = [0, 0, 1, 5, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0];
const STD_DC_LUM_VALUES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const STD_DC_CHR_NRCODES = [0, 0, 3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0];
const STD_DC_CHR_VALUES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

const STD_AC_LUM_NRCODES = [0, 0, 2, 1, 3, 3, 2, 4, 3, 5, 5, 4, 4, 0, 0, 1, 0x7d];
const STD_AC_LUM_VALUES = [
  0x01, 0x02, 0x03, 0x00, 0x04, 0x11, 0x05, 0x12,
  0x21, 0x31, 0x41, 0x06, 0x13, 0x51, 0x61, 0x07,
  0x22, 0x71, 0x14, 0x32, 0x81, 0x91, 0xa1, 0x08,
  0x23, 0x42, 0xb1, 0xc1, 0x15, 0x52, 0xd1, 0xf0,
  0x24, 0x33, 0x62, 0x72, 0x82, 0x09, 0x0a, 0x16,
  0x17, 0x18, 0x19, 0x1a, 0x25, 0x26, 0x27, 0x28,
  0x29, 0x2a, 0x34, 0x35, 0x36, 0x37, 0x38, 0x39,
  0x3a, 0x43, 0x44, 0x45, 0x46, 0x47, 0x48, 0x49,
  0x4a, 0x53, 0x54, 0x55, 0x56, 0x57, 0x58, 0x59,
  0x5a, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69,
  0x6a, 0x73, 0x74, 0x75, 0x76, 0x77, 0x78, 0x79,
  0x7a, 0x83, 0x84, 0x85, 0x86, 0x87, 0x88, 0x89,
  0x8a, 0x92, 0x93, 0x94, 0x95, 0x96, 0x97, 0x98,
  0x99, 0x9a, 0xa2, 0xa3, 0xa4, 0xa5, 0xa6, 0xa7,
  0xa8, 0xa9, 0xaa, 0xb2, 0xb3, 0xb4, 0xb5, 0xb6,
  0xb7, 0xb8, 0xb9, 0xba, 0xc2, 0xc3, 0xc4, 0xc5,
  0xc6, 0xc7, 0xc8, 0xc9, 0xca, 0xd2, 0xd3, 0xd4,
  0xd5, 0xd6, 0xd7, 0xd8, 0xd9, 0xda, 0xe1, 0xe2,
  0xe3, 0xe4, 0xe5, 0xe6, 0xe7, 0xe8, 0xe9, 0xea,
  0xf1, 0xf2, 0xf3, 0xf4, 0xf5, 0xf6, 0xf7, 0xf8,
  0xf9, 0xfa,
];

const STD_AC_CHR_NRCODES = [0, 0, 2, 1, 2, 4, 4, 3, 4, 7, 5, 4, 4, 0, 1, 2, 0x77];
const STD_AC_CHR_VALUES = [
  0x00, 0x01, 0x02, 0x03, 0x11, 0x04, 0x05, 0x21,
  0x31, 0x06, 0x12, 0x41, 0x51, 0x07, 0x61, 0x71,
  0x13, 0x22, 0x32, 0x81, 0x08, 0x14, 0x42, 0x91,
  0xa1, 0xb1, 0xc1, 0x09, 0x23, 0x33, 0x52, 0xf0,
  0x15, 0x62, 0x72, 0xd1, 0x0a, 0x16, 0x24, 0x34,
  0xe1, 0x25, 0xf1, 0x17, 0x18, 0x19, 0x1a, 0x26,
  0x27, 0x28, 0x29, 0x2a, 0x35, 0x36, 0x37, 0x38,
  0x39, 0x3a, 0x43, 0x44, 0x45, 0x46, 0x47, 0x48,
  0x49, 0x4a, 0x53, 0x54, 0x55, 0x56, 0x57, 0x58,
  0x59, 0x5a, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68,
  0x69, 0x6a, 0x73, 0x74, 0x75, 0x76, 0x77, 0x78,
  0x79, 0x7a, 0x82, 0x83, 0x84, 0x85, 0x86, 0x87,
  0x88, 0x89, 0x8a, 0x92, 0x93, 0x94, 0x95, 0x96,
  0x97, 0x98, 0x99, 0x9a, 0xa2, 0xa3, 0xa4, 0xa5,
  0xa6, 0xa7, 0xa8, 0xa9, 0xaa, 0xb2, 0xb3, 0xb4,
  0xb5, 0xb6, 0xb7, 0xb8, 0xb9, 0xba, 0xc2, 0xc3,
  0xc4, 0xc5, 0xc6, 0xc7, 0xc8, 0xc9, 0xca, 0xd2,
  0xd3, 0xd4, 0xd5, 0xd6, 0xd7, 0xd8, 0xd9, 0xda,
  0xe2, 0xe3, 0xe4, 0xe5, 0xe6, 0xe7, 0xe8, 0xe9,
  0xea, 0xf2, 0xf3, 0xf4, 0xf5, 0xf6, 0xf7, 0xf8,
  0xf9, 0xfa,
];

function computeHuffmanTable(nrCodes, values) {
  const table = new Map();
  let code = 0;
  let k = 0;
  for (let len = 1; len <= 16; len += 1) {
    for (let j = 0; j < nrCodes[len]; j += 1) {
      table.set(values[k], { code, length: len });
      k += 1;
      code += 1;
    }
    code <<= 1;
  }
  return table;
}

const HT_DC_LUM = computeHuffmanTable(STD_DC_LUM_NRCODES, STD_DC_LUM_VALUES);
const HT_DC_CHR = computeHuffmanTable(STD_DC_CHR_NRCODES, STD_DC_CHR_VALUES);
const HT_AC_LUM = computeHuffmanTable(STD_AC_LUM_NRCODES, STD_AC_LUM_VALUES);
const HT_AC_CHR = computeHuffmanTable(STD_AC_CHR_NRCODES, STD_AC_CHR_VALUES);

const COS_TABLE = (() => {
  const tbl = new Float64Array(64);
  for (let x = 0; x < 8; x += 1) {
    for (let u = 0; u < 8; u += 1) {
      tbl[u * 8 + x] = Math.cos(((2 * x + 1) * u * Math.PI) / 16);
    }
  }
  return tbl;
})();

function fdctAndQuantize(block, qTable) {
  const out = new Int32Array(64);
  const tmp = new Float64Array(64);
  for (let y = 0; y < 8; y += 1) {
    for (let u = 0; u < 8; u += 1) {
      let sum = 0;
      for (let x = 0; x < 8; x += 1) {
        sum += block[y * 8 + x] * COS_TABLE[u * 8 + x];
      }
      const cu = u === 0 ? Math.SQRT1_2 : 1;
      tmp[y * 8 + u] = 0.5 * cu * sum;
    }
  }
  for (let v = 0; v < 8; v += 1) {
    const cv = v === 0 ? Math.SQRT1_2 : 1;
    for (let u = 0; u < 8; u += 1) {
      let sum = 0;
      for (let y = 0; y < 8; y += 1) {
        sum += tmp[y * 8 + u] * COS_TABLE[v * 8 + y];
      }
      const dctVal = 0.5 * cv * sum;
      const zzIdx = ZIGZAG[v * 8 + u];
      out[zzIdx] = Math.round(dctVal / qTable[zzIdx]);
    }
  }
  return out;
}

export function encodeBaselineJpeg(width, height, rgbPixels) {
  // High-precision quantization tables (2 for DC, 4 for AC) so #A29DC0 stays within +/-2 RGB
  const qLum = new Uint8Array(64).fill(4);
  qLum[0] = 2;
  const qChr = new Uint8Array(64).fill(4);
  qChr[0] = 2;

  const chunks = [];
  // SOI + APP0 (JFIF)
  chunks.push(Buffer.from([
    0xff, 0xd8,
    0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00,
  ]));

  // DQT (0 = Lum, 1 = Chr)
  chunks.push(Buffer.from([0xff, 0xdb, 0x00, 0x43, 0x00]), Buffer.from(qLum));
  chunks.push(Buffer.from([0xff, 0xdb, 0x00, 0x43, 0x01]), Buffer.from(qChr));

  // SOF0 (Baseline DCT, 4:4:4)
  const sof = Buffer.alloc(19);
  sof[0] = 0xff; sof[1] = 0xc0;
  sof.writeUInt16BE(17, 2);
  sof[4] = 8;
  sof.writeUInt16BE(height, 5);
  sof.writeUInt16BE(width, 7);
  sof[9] = 3;
  sof[10] = 1; sof[11] = 0x11; sof[12] = 0;
  sof[13] = 2; sof[14] = 0x11; sof[15] = 1;
  sof[16] = 3; sof[17] = 0x11; sof[18] = 1;
  chunks.push(sof);

  // DHT helper
  function buildDht(tableClassAndId, nrCodes, values) {
    const len = 2 + 1 + 16 + values.length;
    const buf = Buffer.alloc(2 + len);
    buf[0] = 0xff; buf[1] = 0xc4;
    buf.writeUInt16BE(len, 2);
    buf[4] = tableClassAndId;
    for (let i = 1; i <= 16; i += 1) {
      buf[4 + i] = nrCodes[i];
    }
    for (let i = 0; i < values.length; i += 1) {
      buf[21 + i] = values[i];
    }
    return buf;
  }

  chunks.push(buildDht(0x00, STD_DC_LUM_NRCODES, STD_DC_LUM_VALUES));
  chunks.push(buildDht(0x10, STD_AC_LUM_NRCODES, STD_AC_LUM_VALUES));
  chunks.push(buildDht(0x01, STD_DC_CHR_NRCODES, STD_DC_CHR_VALUES));
  chunks.push(buildDht(0x11, STD_AC_CHR_NRCODES, STD_AC_CHR_VALUES));

  // SOS
  chunks.push(Buffer.from([
    0xff, 0xda, 0x00, 0x0c,
    0x03,
    0x01, 0x00,
    0x02, 0x11,
    0x03, 0x11,
    0x00, 0x3f, 0x00,
  ]));

  const entropyBytes = [];
  let bitBuf = 0;
  let bitCount = 0;

  function writeBits(code, length) {
    for (let i = length - 1; i >= 0; i -= 1) {
      bitBuf = (bitBuf << 1) | ((code >>> i) & 1);
      bitCount += 1;
      if (bitCount === 8) {
        entropyBytes.push(bitBuf);
        if (bitBuf === 0xff) {
          entropyBytes.push(0x00);
        }
        bitBuf = 0;
        bitCount = 0;
      }
    }
  }

  function encodeSignedValue(val) {
    if (val === 0) return { bits: 0, code: 0 };
    const abs = Math.abs(val);
    const bits = Math.floor(Math.log2(abs)) + 1;
    const code = val > 0 ? val : val + (1 << bits) - 1;
    return { bits, code };
  }

  function encodeBlock(du, prevDc, htDc, htAc) {
    const diff = du[0] - prevDc;
    const dcEnc = encodeSignedValue(diff);
    const dcHuff = htDc.get(dcEnc.bits);
    writeBits(dcHuff.code, dcHuff.length);
    if (dcEnc.bits > 0) {
      writeBits(dcEnc.code, dcEnc.bits);
    }

    let endNonZero = 63;
    while (endNonZero > 0 && du[endNonZero] === 0) {
      endNonZero -= 1;
    }
    if (endNonZero === 0) {
      const eob = htAc.get(0x00);
      writeBits(eob.code, eob.length);
      return du[0];
    }

    let i = 1;
    while (i <= endNonZero) {
      let zeroRun = 0;
      while (du[i] === 0 && i <= endNonZero) {
        zeroRun += 1;
        i += 1;
      }
      while (zeroRun >= 16) {
        const zrl = htAc.get(0xf0);
        writeBits(zrl.code, zrl.length);
        zeroRun -= 16;
      }
      const acEnc = encodeSignedValue(du[i]);
      const sym = (zeroRun << 4) | acEnc.bits;
      const acHuff = htAc.get(sym);
      writeBits(acHuff.code, acHuff.length);
      writeBits(acEnc.code, acEnc.bits);
      i += 1;
    }

    if (endNonZero < 63) {
      const eob = htAc.get(0x00);
      writeBits(eob.code, eob.length);
    }
    return du[0];
  }

  const yBlock = new Float64Array(64);
  const cbBlock = new Float64Array(64);
  const crBlock = new Float64Array(64);
  let dcY = 0;
  let dcCb = 0;
  let dcCr = 0;

  for (let by = 0; by < height; by += 8) {
    for (let bx = 0; bx < width; bx += 8) {
      for (let py = 0; py < 8; py += 1) {
        const sy = Math.min(by + py, height - 1);
        for (let px = 0; px < 8; px += 1) {
          const sx = Math.min(bx + px, width - 1);
          const idx = (sy * width + sx) * 3;
          const r = rgbPixels[idx];
          const g = rgbPixels[idx + 1];
          const b = rgbPixels[idx + 2];
          const cell = py * 8 + px;
          yBlock[cell] = (0.299 * r + 0.587 * g + 0.114 * b) - 128;
          cbBlock[cell] = (-0.168736 * r - 0.331264 * g + 0.5 * b);
          crBlock[cell] = (0.5 * r - 0.418688 * g - 0.081312 * b);
        }
      }

      dcY = encodeBlock(fdctAndQuantize(yBlock, qLum), dcY, HT_DC_LUM, HT_AC_LUM);
      dcCb = encodeBlock(fdctAndQuantize(cbBlock, qChr), dcCb, HT_DC_CHR, HT_AC_CHR);
      dcCr = encodeBlock(fdctAndQuantize(crBlock, qChr), dcCr, HT_DC_CHR, HT_AC_CHR);
    }
  }

  if (bitCount > 0) {
    const padBits = 8 - bitCount;
    writeBits((1 << padBits) - 1, padBits);
  }

  chunks.push(Buffer.from(entropyBytes));
  chunks.push(Buffer.from([0xff, 0xd9])); // EOI
  return Buffer.concat(chunks);
}

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function buildAssetFixture(reqPath) {
  const ext = path.extname(reqPath).toLowerCase();
  const isPrivacyAsset = reqPath.includes('alegria-entrega-rosto-tampado');

  if (ext === '.svg') {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="160" viewBox="0 0 120 160"><rect width="120" height="160" fill="#EFEBE2"/><rect x="16" y="16" width="88" height="128" fill="none" stroke="#4D403A" stroke-width="2"/></svg>`;
    return { contentType: 'image/svg+xml', body: Buffer.from(svg, 'utf8') };
  }

  if (isPrivacyAsset) {
    // Genuine 120x160 JPEG with #A29DC0 (rgb(162, 157, 192)) privacy circle over warm photo background
    const w = 120;
    const h = 160;
    const rgb = Buffer.alloc(w * h * 3);
    const cx = 60;
    const cy = 54;
    const rSq = 34 * 34;
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const idx = (y * w + x) * 3;
        const dx = x - cx;
        const dy = y - cy;
        if (dx * dx + dy * dy <= rSq) {
          rgb[idx] = 162;
          rgb[idx + 1] = 157;
          rgb[idx + 2] = 192;
        } else {
          rgb[idx] = 205;
          rgb[idx + 1] = 188;
          rgb[idx + 2] = 172;
        }
      }
    }
    return { contentType: 'image/jpeg', body: encodeBaselineJpeg(w, h, rgb) };
  }

  const hsh = hashString(reqPath);
  const r = 110 + (hsh & 0x5f);
  const g = 100 + ((hsh >>> 8) & 0x5f);
  const b = 95 + ((hsh >>> 16) & 0x5f);
  const isPortrait = reqPath.includes('croqui') || reqPath.includes('editorial-') || reqPath.includes('manequim') || reqPath.includes('tecnico');
  const w = isPortrait ? 120 : 160;
  const h = isPortrait ? 160 : 120;

  if (ext === '.jpg' || ext === '.jpeg') {
    const rgb = Buffer.alloc(w * h * 3);
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const idx = (y * w + x) * 3;
        const border = x < 8 || y < 8 || x >= w - 8 || y >= h - 8;
        rgb[idx] = border ? 77 : r;
        rgb[idx + 1] = border ? 64 : g;
        rgb[idx + 2] = border ? 58 : b;
      }
    }
    return { contentType: 'image/jpeg', body: encodeBaselineJpeg(w, h, rgb) };
  }

  // Default PNG (transparent border for croquis/cutouts, tinted interior)
  const rgba = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const idx = (y * w + x) * 4;
      const inside = x >= 10 && y >= 10 && x < w - 10 && y < h - 10;
      rgba[idx] = inside ? r : 0;
      rgba[idx + 1] = inside ? g : 0;
      rgba[idx + 2] = inside ? b : 0;
      rgba[idx + 3] = inside ? 255 : 0;
    }
  }
  return { contentType: 'image/png', body: encodePngRgba(w, h, rgba) };
}

export async function startSelfTestServer({ rootDir }) {
  const fixturePath = path.join(rootDir, 'tests', 'e2e', 'fixtures', 'mock-portfolio.html');
  if (!fs.existsSync(fixturePath)) {
    throw new Error(`Self-test fixture missing at ${fixturePath}`);
  }
  const htmlBytes = fs.readFileSync(fixturePath);
  const assetCache = new Map();
  const port = await getFreePort();
  const url = `http://127.0.0.1:${port}/`;

  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', url);
    const pathname = decodeURIComponent(reqUrl.pathname);

    if (pathname === '/' || pathname === '/index.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(htmlBytes);
      return;
    }

    if (pathname === '/favicon.ico') {
      const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#FFFFFF"/><text x="4" y="22" font-family="serif" font-size="18" fill="#4D403A">PM</text></svg>`;
      res.writeHead(200, { 'Content-Type': 'image/svg+xml' });
      res.end(icon);
      return;
    }

    if (pathname.startsWith('/assets/')) {
      let cached = assetCache.get(pathname);
      if (!cached) {
        cached = buildAssetFixture(pathname);
        assetCache.set(pathname, cached);
      }
      res.writeHead(200, {
        'Content-Type': cached.contentType,
        'Cache-Control': 'no-store',
      });
      res.end(cached.body);
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`Not Found: ${pathname}`);
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', resolve);
  });

  return {
    url,
    async stop() {
      await new Promise((resolve) => server.close(() => resolve()));
    },
  };
}
