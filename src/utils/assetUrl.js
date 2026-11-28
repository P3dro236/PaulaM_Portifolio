/**
 * Resolve caminhos de mídia em public/ de forma portável
 * (compatível com raiz '/', subcaminhos de GitHub Pages e base './').
 */
export function assetUrl(relativePath) {
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedPath = relativePath.replace(/^\/+/, '');
  return `${normalizedBase}${normalizedPath}`;
}
