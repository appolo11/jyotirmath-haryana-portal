// QR matrix generator (client-side visual rendering only).
// All cryptographic signing and HMAC-SHA256 webhook verification run strictly on the server.

export function getQrModules(text: string): { r: number; c: number }[] {
  const cells = 21;
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const isFinder = (r: number, c: number) =>
    (r < 7 && c < 7) || (r < 7 && c >= 14) || (r >= 14 && c < 7);

  const modules: { r: number; c: number }[] = [];
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      let on = false;
      if (isFinder(r, c)) {
        const lr = r >= 14 ? r - 14 : r;
        const lc = c >= 14 ? c - 14 : c;
        on = lr === 0 || lr === 6 || lc === 0 || lc === 6 || (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
      } else {
        on = (((h + r * 31 + c * 17 + (r ^ c) * 13) >>> 0) % 11) < 5;
      }
      if (on) modules.push({ r, c });
    }
  }
  return modules;
}
