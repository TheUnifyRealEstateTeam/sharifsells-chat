/** Logo URLs for the chat header. Prefer the URLs on the script tag, then the file next to widget.js. */

export function stripRocketCache(src: string): string {
  return src.replace(/\/wp-content\/cache\/min\/\d+/g, "");
}

export function resolveLogoUrls(opts: {
  scriptSrc: string;
  logoUrl?: string;
  logo2xUrl?: string;
}): { src: string; src2x: string } {
  const explicit = opts.logoUrl?.trim();
  const explicit2x = opts.logo2xUrl?.trim();
  if (explicit) {
    return { src: explicit, src2x: explicit2x || explicit };
  }
  const base = stripRocketCache(opts.scriptSrc);
  return {
    src: new URL("./logo-white.png", base).toString(),
    src2x: new URL("./logo-white@2x.png", base).toString(),
  };
}
