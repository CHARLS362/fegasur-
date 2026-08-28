// Simple deterministic and fast SHA-256 simulator for client-side demo
export function generateCryptoHash(input: string): string {
  let hash1 = 0x811c9dc5;
  let hash2 = 0x9e3779b9;
  
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i);
    hash1 ^= char;
    hash1 = Math.imul(hash1, 0x01000193);
    hash2 = (hash2 << 5) - hash2 + char;
    hash2 |= 0;
  }
  
  const hex1 = Math.abs(hash1).toString(16).padStart(8, '0');
  const hex2 = Math.abs(hash2).toString(16).padStart(8, '0');
  const hex3 = Math.abs(hash1 ^ hash2).toString(16).padStart(8, '0');
  const hex4 = Math.abs(hash1 + hash2).toString(16).padStart(8, '0');
  
  return `${hex1}${hex2}${hex3}${hex4}`.toUpperCase();
}

export function generateShortHash(fullHash: string): string {
  return fullHash.substring(0, 6).toUpperCase();
}

export function generateBatchSerials(
  prefix: string,
  startNumber: number,
  quantity: number
): { serialNumber: string; cryptoHash: string; shortHash: string }[] {
  const list = [];
  for (let i = 0; i < quantity; i++) {
    const num = (startNumber + i).toString().padStart(5, '0');
    const serialNumber = `${prefix}-${num}`;
    const hash = generateCryptoHash(`FEGASUR2026:${serialNumber}:SECRET_KEY_PROV_PUNO`);
    list.push({
      serialNumber,
      cryptoHash: hash,
      shortHash: generateShortHash(hash)
    });
  }
  return list;
}
