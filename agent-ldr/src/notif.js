// Notification sur le téléphone de l'agence (Web Push, RFC 8291 + VAPID) : gratuit, sans compte, PC éteint.
// Le texte est chiffré pour CE téléphone, et ne contient jamais de nom, de mail ni de numéro.
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const oct = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const txt = s => new TextEncoder().encode(s);
const coller = (...a) => { const r = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { r.set(x, i); i += x.length; } return r; };
const hkdf = async (sel, cle, info, n) => new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: sel, info }, await crypto.subtle.importKey("raw", cle, "HKDF", false, ["deriveBits"]), n * 8));

// Seuls les vrais services de notification des navigateurs : le serveur ne peut pas être envoyé ailleurs.
export const adressePermise = u => { try { const x = new URL(u); return x.protocol === "https:" && /(^|\.)(fcm\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/.test(x.hostname); } catch { return false; } };

export async function chiffrer(abo, message) {
  const eux = oct(abo.p256dh), auth = oct(abo.auth), sel = crypto.getRandomValues(new Uint8Array(16));
  const moi = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const pub = new Uint8Array(await crypto.subtle.exportKey("raw", moi.publicKey));
  const commun = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: await crypto.subtle.importKey("raw", eux, { name: "ECDH", namedCurve: "P-256" }, false, []) }, moi.privateKey, 256));
  const ikm = await hkdf(auth, commun, coller(txt("WebPush: info\0"), eux, pub), 32);
  const cle = await crypto.subtle.importKey("raw", await hkdf(sel, ikm, txt("Content-Encoding: aes128gcm\0"), 16), "AES-GCM", false, ["encrypt"]);
  const iv = await hkdf(sel, ikm, txt("Content-Encoding: nonce\0"), 12);
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, cle, coller(txt(message), new Uint8Array([2]))));
  return coller(sel, new Uint8Array([0, 0, 16, 0, 65]), pub, c);
}
export async function pousser(env, abo, contenu) {
  if (!adressePermise(abo.endpoint)) return 0;
  const h = b64(txt('{"typ":"JWT","alg":"ES256"}')) + "." + b64(txt(JSON.stringify({ aud: new URL(abo.endpoint).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: "mailto:admin@agence-ldr.fr" })));
  const cle = await crypto.subtle.importKey("jwk", JSON.parse(env.NOTIF_PRIVEE), { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const jwt = h + "." + b64(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, cle, txt(h)));
  const r = await fetch(abo.endpoint, { method: "POST", redirect: "manual", signal: AbortSignal.timeout(8000), body: await chiffrer(abo, JSON.stringify(contenu)),
    headers: { ttl: "86400", urgency: "high", "content-encoding": "aes128gcm", "content-type": "application/octet-stream", authorization: `vapid t=${jwt}, k=${env.NOTIF_PUBLIQUE}` } });
  await r.body?.cancel();
  return r.status;
}
