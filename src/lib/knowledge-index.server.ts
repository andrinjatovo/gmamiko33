import { explicitKnowledgeLinks } from "./knowledge-links";
import { generateEmbeddings } from "@lovable.dev/ai-gateway";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export const EMBEDDING_MODEL = "google/gemini-embedding-2";
export const KNOWLEDGE_TABLES = ["kb_entries", "kb_products", "kb_suppliers", "forwarders"] as const;
export type KnowledgeTable = (typeof KNOWLEDGE_TABLES)[number];

export function knowledgeText(table: KnowledgeTable, row: Record<string, unknown>) {
  return `${table}\n${Object.entries(row)
    .filter(([k,v]) => !["id", "created_at", "updated_at", "position"].includes(k) && v != null)
    .map(([k,v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : String(v)}`).join("\n")}`.slice(0, 5500);
}
async function hash(text: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2,"0")).join("");
}

/** Persists only changed embeddings; native model dimensions are never overridden. */
export async function indexKnowledgeBatch(table: KnowledgeTable, offset = 0, id?: string) {
  let query = supabaseAdmin.from(table).select("*").order("id").range(offset, offset + 15);
  if (id) query = query.eq("id", id);
  const { data: rows, error } = await query;
  if (error) throw new Error(error.message);
  const input = await Promise.all((rows ?? []).map(async (r) => {
    const text = knowledgeText(table, r);
    return { row: r, text, hash: await hash(text), key: `${table}:${r.id}` };
  }));
  if (!input.length) return { done: true, nextOffset: offset, indexed: 0 };
  const { data: old, error: cacheError } = await supabaseAdmin.from("knowledge_search_index").select("source_key,content_hash,model,embedding,related_sources").in("source_key", input.map((r) => r.key));
  if (cacheError) throw new Error(cacheError.message);
  const changed = input.filter((r) => !old?.some((o) => o.source_key === r.key && o.content_hash === r.hash && o.model === EMBEDDING_MODEL));
  const references = await Promise.all(KNOWLEDGE_TABLES.map(async (source) => {
    const { data } = await supabaseAdmin.from(source).select("*").limit(500);
    return (data ?? []).map((row) => ({ key: `${source}:${row.id}`, name: "title" in row ? String(row.title) : "name" in row ? String(row.name) : "" }));
  }));
  const result = changed.length ? await generateEmbeddings({ model: EMBEDDING_MODEL, input: changed.map((r) => r.text) }) : null;
  const records = input.map((r) => {
    const i = changed.findIndex((c) => c.key === r.key);
    const vector = i >= 0 ? result?.data.find((v) => v.index === i)?.embedding : old?.find((o) => o.source_key === r.key)?.embedding;
    if (!Array.isArray(vector) || !vector.length) throw new Error("Index IA tsy feno.");
    return { source_key: r.key, source_table: table, source_id: r.row.id, content_hash: r.hash, model: EMBEDDING_MODEL, embedding: vector, related_sources: explicitKnowledgeLinks(r.text, r.key, references.flat()), indexed_at: new Date().toISOString() };
  });
  const { error: writeError } = await supabaseAdmin.from("knowledge_search_index").upsert(records);
  if (writeError) throw new Error(writeError.message);
  return { done: (rows?.length ?? 0) < 16, nextOffset: offset + (rows?.length ?? 0), indexed: changed.length };
}

export async function semanticMatches(question: string) {
  const embedding = await generateEmbeddings({ model: EMBEDDING_MODEL, input: question.slice(0,4000) });
  const vector = embedding.data[0]?.embedding;
  if (!Array.isArray(vector)) throw new Error("Recherche IA tsy feno.");
  const { data, error } = await supabaseAdmin.rpc("search_knowledge_vectors", { query_embedding: vector, query_model: EMBEDDING_MODEL, result_limit: 40 });
  if (error) throw new Error(error.message);
  return (data ?? []).filter((r) => r.similarity >= 0.55);
}
