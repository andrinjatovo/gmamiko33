export type NamedKnowledge = { key: string; name: string };
const normalize = (text: string) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\u4e00-\u9fff]+/g, " ").trim();
/** Link explicit named mentions only; similar subject matter is not a proven business relationship. */
export function explicitKnowledgeLinks(text: string, ownKey: string, candidates: NamedKnowledge[]) {
  const haystack = ` ${normalize(text)} `;
  return candidates.filter((c) => {
    const name = normalize(c.name);
    return c.key !== ownKey && name.length >= 4 && haystack.includes(` ${name} `);
  }).map((c) => c.key).slice(0,30);
}
