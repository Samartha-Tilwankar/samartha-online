import { LOGO_B64 } from "@/lib/logoData";

export async function GET() {
  const pngBuf = Buffer.from(LOGO_B64, "base64");
  const header = Buffer.alloc(22);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type = 1 (ICO)
  header.writeUInt16LE(1, 4); // count = 1 image
  header.writeUInt8(72, 6); // width = 72
  header.writeUInt8(72, 7); // height = 72
  header.writeUInt8(0, 8); // colorCount = 0
  header.writeUInt8(0, 9); // reserved = 0
  header.writeUInt16LE(1, 10); // planes = 1
  header.writeUInt16LE(32, 12); // bitCount = 32
  header.writeUInt32LE(pngBuf.length, 14); // bytesInRes
  header.writeUInt32LE(22, 18); // imageOffset = 22

  const icoBuf = Buffer.concat([header, pngBuf]);
  return new Response(icoBuf, {
    headers: {
      "Content-Type": "image/x-icon",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
