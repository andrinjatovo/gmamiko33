CREATE TABLE public.knowledge_search_index (
 source_key text PRIMARY KEY,
 source_table text NOT NULL CHECK (source_table IN ('kb_entries','kb_products','kb_suppliers','forwarders')),
 source_id uuid NOT NULL,
 content_hash text NOT NULL,
 model text NOT NULL,
 embedding double precision[] NOT NULL,
 indexed_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.knowledge_search_index TO service_role;
ALTER TABLE public.knowledge_search_index ENABLE ROW LEVEL SECURITY;
CREATE INDEX knowledge_search_source_idx ON public.knowledge_search_index(source_table,source_id);
CREATE FUNCTION public.search_knowledge_vectors(query_embedding double precision[], query_model text, result_limit integer DEFAULT 30)
RETURNS TABLE(source_table text, source_id uuid, similarity double precision)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
 SELECT k.source_table, k.source_id,
 (SELECT sum(v.x * v.y) / NULLIF(sqrt(sum(v.x*v.x)) * sqrt(sum(v.y*v.y)),0)
 FROM unnest(k.embedding, query_embedding) AS v(x,y)) AS similarity
 FROM public.knowledge_search_index k
 WHERE k.model=query_model AND cardinality(k.embedding)=cardinality(query_embedding)
 ORDER BY similarity DESC NULLS LAST
 LIMIT greatest(1,least(result_limit,60));
$$;
REVOKE ALL ON FUNCTION public.search_knowledge_vectors(double precision[],text,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.search_knowledge_vectors(double precision[],text,integer) TO service_role;