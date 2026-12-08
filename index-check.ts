import { indexKnowledgeBatch, KNOWLEDGE_TABLES } from "./src/lib/knowledge-index.server";
for (const table of KNOWLEDGE_TABLES) {
 let offset=0, total=0;
 while(true){const r=await indexKnowledgeBatch(table,offset); total+=r.indexed; if(r.done)break; offset=r.nextOffset;}
 console.log(table, total, "indexed");
}
