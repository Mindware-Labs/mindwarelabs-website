/* Un freno a los envíos repetidos, por conexión y por destinatario: nadie debe poder
   llenar de confirmaciones el buzón de otra persona. Vive en la memoria de cada
   instancia. En Vercel conviene añadir una regla de su cortafuegos. */
const SPAN = 10 * 60_000;
const MOST = { ip: 6, email: 3 };

const seen = new Map<string, number[]>();

export function allowed(ip: string, email: string, now = Date.now()) {
  for (const [key, times] of seen) if (now - times.at(-1)! > SPAN) seen.delete(key);
  const keys: [string, number][] = [[`email:${email.toLowerCase()}`, MOST.email]];
  if (ip) keys.push([`ip:${ip}`, MOST.ip]);
  const recent = keys.map(([key]) => (seen.get(key) ?? []).filter((time) => now - time < SPAN));
  if (recent.some((times, index) => times.length >= keys[index][1])) return false;
  keys.forEach(([key], index) => seen.set(key, [...recent[index], now]));
  return true;
}
