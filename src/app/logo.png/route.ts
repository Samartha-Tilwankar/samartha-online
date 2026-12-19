import { LOGO_B64 } from "@/lib/logoData";

export async function GET() {
  const buf = Buffer.from(LOGO_B64, "base64");
  return new Response(buf, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
