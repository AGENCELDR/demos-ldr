// Une seule porte vers l'IA. Changer d'IA = changer ce fichier et les 3 tarifs, rien d'autre.
import { FORME } from "./regles.js";
// $ par million de jetons (tarif « non mondial », donc données gardées dans l'UE), relu le 31/12/2026 sur cloud.google.com
export const TARIFS = { "gemini-3.5-flash": [1.65, 9.9, 0.165], "gemini-3.5-flash-lite": [0.33, 2.75, 0.033] };
export const SORTIE_MAX = 1600;
export const cout = (modele, u) => { const [e, s, c] = TARIFS[modele]; const cache = u.cachedContentTokenCount || 0;
  return ((u.promptTokenCount - cache) * e + cache * c + ((u.candidatesTokenCount || 0) + (u.thoughtsTokenCount || 0)) * s) / 1e6; };
export const pireCout = (modele, octets) => { const [e, s] = TARIFS[modele]; return (octets / 2.5 * e + SORTIE_MAX * s) / 1e6; };

export async function demander(env, systeme, messages) {
  const corps = JSON.stringify({
    systemInstruction: { parts: [{ text: systeme }] },
    contents: messages.map(m => ({ role: m.qui === "ia" ? "model" : "user", parts: [{ text: m.texte }] })),
    generationConfig: { responseMimeType: "application/json", responseSchema: FORME, maxOutputTokens: SORTIE_MAX, thinkingConfig: { thinkingLevel: "low" } },
  });
  const r = await fetch(`${env.IA_ADRESSE}/${env.IA_MODELE}:generateContent`, {
    method: "POST", headers: { "content-type": "application/json", ...(env.IA_CLE ? { "x-goog-api-key": env.IA_CLE } : {}) }, body: corps, signal: AbortSignal.timeout(20000),
  });
  if (!r.ok) { await r.body?.cancel(); throw Object.assign(new Error("ia " + r.status), { sansFrais: true }); }
  const j = await r.json();
  const prix = cout(env.IA_MODELE, j.usageMetadata || { promptTokenCount: corps.length / 2.5 });
  let sortie = null;
  try { sortie = JSON.parse((j.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || "").join("")); } catch { }
  return { sortie, prix };
}
