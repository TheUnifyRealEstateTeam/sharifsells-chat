import { LOGO_WHITE_1X, LOGO_WHITE_2X } from "./logo-data";

function pngBytes(encoded: string): Uint8Array {
  const binary = atob(encoded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export function logoResponse(scale: "1x" | "2x"): Response {
  const bytes = pngBytes(scale === "1x" ? LOGO_WHITE_1X : LOGO_WHITE_2X);
  return new Response(bytes, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
