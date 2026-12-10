// Moteur de recherche global de la base de connaissances (serveur uniquement).
// Recherche insensible à la casse et aux accents, tolérante aux mots partiels,
// sur toutes les tables pertinentes.
import { supabaseAdmin } from "@/integrations/supabase/client.server";

/** Normalise un texte : minuscules, sans accents, ponctuation réduite. */
export function norm(text: string) {
  return (text ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, " ")
    .trim();
}

const STOP = new Set([
  "ary","dia","ary","amin","amina","izay","ianao","aho","izy","ny","ao","ve","no","fa","ka","sy","ho","ilay",
  "les","des","une","uns","est","que","qui","pour","avec","dans","sur","par","pas","plus","cette","cet","ces",
  "the","and","you","for","with","what","how","about","tell","hoe","atao","inona","ahoana","misy","ity","ireo",
  "azafady","mba","tsy","efa","koa","aiza","oviana","iza","raha","rehefa","satria","noho","anao","anay",
]);

/** Groupes de synonymes multilingues (malagasy, français, anglais, chinois, pinyin). */
const SYNONYMS: string[][] = [
  ["kiraro","chaussure","chaussures","shoe","shoes","sneaker","sneakers","鞋","xie"],
  ["akanjo","vetement","vetements","habit","habits","clothes","clothing","shirt","tshirt","衣服","yifu"],
  ["kitapo","sac","sacs","bag","bags","handbag","包","bao"],
  ["finday","telephone","smartphone","phone","mobile","portable","手机","shouji"],
  ["solosaina","ordinateur","laptop","computer","pc","电脑","diannao"],
  ["famatsiana","fournisseur","fournisseurs","supplier","suppliers","vendor","mpamatsy","供应商","gongyingshang"],
  ["transitaire","transitaires","forwarder","forwarders","freight","fret","货代","huodai","mpitatitra"],
  ["sambo","bateau","maritime","mer","sea","ship","shipping","海运","haiyun"],
  ["fiaramanidina","avion","aerien","air","plane","空运","kongyun"],
  ["vidiny","prix","tarif","tarifs","price","cost","cout","价格","jiage","sarany"],
  ["lanja","poids","weight","kilo","kg","重量","zhongliang"],
  ["habe","volume","dimension","dimensions","size","taille","cbm","体积","tiji"],
  ["vokatra","produit","produits","product","products","entana","marchandise","产品","chanpin"],
  ["fandoavam","paiement","payer","payment","pay","alipay","付款","fukuan"],
  ["bateria","batterie","battery","pile","电池","dianchi"],
  ["ranoka","liquide","liquid","液体","yeti"],
  ["fragile","vaky","易碎","yisui"],
  ["haingon","cosmetique","cosmetiques","beaute","makeup","化妆品","huazhuangpin"],
  ["kilalao","jouet","jouets","toy","toys","玩具","wanju"],
  ["tariby","cable","cables","câble","fil","electrique","électrique","电线","电缆","dianlan","charging cable","data cable"],
  ["chargeur","charger","chargement","充电","充电器","chongdianqi"],
  ["hdmi","type-c","type c","usb-c","usb c","数据线"],
];
const SYN_INDEX = new Map<string, string[]>();
for (const g of SYNONYMS) for (const w of g) SYN_INDEX.set(norm(w), g.map(norm));

/** Ajoute les synonymes multilingues connus aux jetons de recherche. */
export function expand(words: string[]) {
  const out = new Set(words);
  for (const w of words) for (const s of SYN_INDEX.get(w) ?? []) if (s.length >= 2 || /[一-鿿]/.test(s)) out.add(s);
  return Array.from(out);
}

/** Découpe une question en jetons utiles (>= 3 caractères, hors mots vides). */
export function tokens(question: string) {
  const raw = norm(question).split(" ").filter(Boolean);
  const kept = raw.filter((w) => w.length >= 3 && !STOP.has(w));
  return Array.from(new Set(kept.length ? kept : raw));
}

/** Nombre de jetons retrouvés dans un texte, avec bonus si présent dans un champ fort. */
function hits(text: string, words: string[]) {
  const t = norm(text);
  if (!t) return 0;
  let n = 0;
  for (const w of words) {
    if (t.includes(w)) {
      n += 1;
      continue;
    }
    // Tolérance : mot partiel inverse (l'entrée est plus courte que le jeton)
    if (w.length >= 5 && t.split(" ").some((p) => p.length >= 4 && w.includes(p))) n += 0.5;
  }
  return n;
}

export type Scored<T> = { row: T; score: number; strong: boolean };

/**
 * Classe des lignes : `strong` = au moins un jeton retrouvé dans un champ
 * identifiant (titre, nom, mots-clés, catégorie).
 */
export function rank<T extends Record<string, unknown>>(
  rows: T[],
  words: string[],
  strongFields: (keyof T)[],
  weakFields: (keyof T)[],
): Scored<T>[] {
  if (!words.length) return rows.map((row) => ({ row, score: 0, strong: false }));
  return rows
    .map((row) => {
      const strongText = strongFields.map((f) => stringify(row[f])).join(" ");
      const weakText = weakFields.map((f) => stringify(row[f])).join(" ");
      const s = hits(strongText, words);
      const w = hits(weakText, words);
      return { row, score: s * 4 + w, strong: s > 0 };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
}

function stringify(v: unknown): string {
  if (v == null) return "";
  if (Array.isArray(v)) return v.join(" ");
  return String(v);
}

export type GlobalSearch = Awaited<ReturnType<typeof globalSearch>>;

/**
 * Recherche globale : charge les tables pertinentes puis classe les lignes.
 * Renvoie à la fois les correspondances (matched) et un fond général (fallback)
 * pour que l'assistant garde du contexte même sans correspondance.
 */
export async function globalSearch(question: string) {
  const words = expand(tokens(question));

  const [entries, forwarders, products, suppliers, folders, items] = await Promise.all([
    supabaseAdmin.from("kb_entries").select("id, category, title, content, tags, updated_at").eq("is_active", true).limit(1000),
    supabaseAdmin.from("forwarders").select("*").eq("is_active", true).limit(200),
    supabaseAdmin.from("kb_products").select("*").limit(1000),
    supabaseAdmin.from("kb_suppliers").select("*").limit(500),
    supabaseAdmin.from("folders").select("id, name").limit(200),
    supabaseAdmin.from("items").select("title, content, type, block_id").in("type", ["text", "link"]).limit(800),
  ]);

  let semantic: { source_table: string; source_id: string; similarity: number }[] = [];
  let semanticWarning: string | null = null;
  try {
    const m = await import("./knowledge-index.server");
    semantic = await m.semanticMatches(question);
  } catch (error) {
    console.warn("Semantic knowledge search unavailable", error instanceof Error ? error.message : "unknown");
    semanticWarning = "Fikarohana IA tsy mandeha amin'izao. Mots-clés ihany no nampiasaina.";
  }
  // Follow only stored explicit mentions; always hydrate from current, active source rows.
  if (semantic.length) {
    const keys = semantic.map((m) => `${m.source_table}:${m.source_id}`);
    const { data: links } = await supabaseAdmin.from("knowledge_search_index").select("related_sources").in("source_key", keys);
    for (const key of new Set((links ?? []).flatMap((r) => r.related_sources))) {
      const [table, id] = key.split(":");
      if (table && id && !semantic.some((m) => m.source_table === table && m.source_id === id))
        semantic.push({ source_table: table, source_id: id, similarity: 0.55 });
    }
  }
  function hybrid<T extends Record<string, unknown>>(rows: T[], table: string, strong: (keyof T)[], weak: (keyof T)[]) {
    const lexical = rank(rows, words, strong, weak);
    const map = new Map(lexical.map((r) => [String(r.row["id"]), r]));
    for (const match of semantic.filter((m) => m.source_table === table)) {
      const row = rows.find((r) => r["id"] === match.source_id);
      if (!row) continue;
      const old = map.get(match.source_id);
      map.set(match.source_id, { row, score: (old?.score ?? 0) + match.similarity * 8, strong: old?.strong ?? false });
    }
    return Array.from(map.values()).sort((a,b) => b.score-a.score);
  }
  const e = hybrid(entries.data ?? [], "kb_entries", ["title", "tags", "category"], ["content"]);
  const f = hybrid(forwarders.data ?? [], "forwarders", ["name", "city"], ["notes", "departure_country", "delivery_standard", "delivery_express"]);
  const p = hybrid(products.data ?? [], "kb_products", ["name", "name_fr", "name_en", "name_mg", "name_zh", "platform_name", "aliases", "category"], ["material", "transport_advice", "dimensions"]);
  const s = hybrid(suppliers.data ?? [], "kb_suppliers", ["name", "platform"], ["notes", "shop_url"]);
  const fo = rank(folders.data ?? [], words, ["name"], []);
  const it = rank(items.data ?? [], words, ["title"], ["content"]);

  return {
    words,
    semanticWarning,
    entries: e,
    forwarders: f,
    products: p,
    suppliers: s,
    folders: fo,
    items: it,
    all: {
      entries: entries.data ?? [],
      forwarders: forwarders.data ?? [],
      products: products.data ?? [],
      suppliers: suppliers.data ?? [],
    },
    matchCount: e.length + f.length + p.length + s.length + fo.length + it.length,
    strongCount:
      e.filter((r) => r.strong).length +
      f.filter((r) => r.strong).length +
      p.filter((r) => r.strong).length +
      s.filter((r) => r.strong).length,
  };
}
