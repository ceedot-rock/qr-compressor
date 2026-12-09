import { Unzlib, zlibSync } from "fflate";

export const MAX_UNPACK_BYTES = 10 * 1024 * 1024;

export function zlibPack(bytes: Uint8Array): Uint8Array {
  return zlibSync(bytes, { level: 9 });
}

export function zlibUnpack(bytes: Uint8Array, maxOutputBytes = MAX_UNPACK_BYTES): Uint8Array {
  if (!Number.isSafeInteger(maxOutputBytes) || maxOutputBytes < 0) {
    throw new RangeError("maxOutputBytes must be a non-negative safe integer");
  }
  const chunks: Uint8Array[] = [];
  let total = 0;
  const inflate = new Unzlib((chunk) => {
    total += chunk.length;
    if (total > maxOutputBytes) {
      throw new RangeError(`decompressed output exceeds ${maxOutputBytes} bytes`);
    }
    chunks.push(chunk);
  });
  inflate.push(bytes, true);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { out.set(chunk, offset); offset += chunk.length; }
  return out;
}

export function utf8Encode(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

export function utf8Decode(bytes: Uint8Array): string {
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}
