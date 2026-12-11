import { describe, test, expect, vi } from "vitest";
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: {} }));
import { norm, expand, tokens, rank } from "./search.server";
import { explicitKnowledgeLinks } from "./knowledge-links";
describe("multilingual knowledge retrieval", () => {
 test("normalizes accents and case", () => expect(norm("TéléPhone À Mada")).toBe("telephone a mada"));
 test("Malagasy shoes finds French, English and Chinese synonyms", () => expect(expand(tokens("kiraro"))).toEqual(expect.arrayContaining(["shoes","chaussures","鞋"])));
 test("Chinese names remain searchable", () => expect(tokens("鞋")).toContain("鞋"));
 test("Malagasy cheap is not mistaken for fragile", () => expect(expand(["mora"])).not.toContain("fragile"));
 test("product aliases are used", () => {
  const rows=[{name:"A",aliases:"shoes",material:""},{name:"B",aliases:"phone",material:""}];
  expect(rank(rows,expand(["kiraro"]),["name","aliases"],["material"]).map(r=>r.row.name)).toEqual(["A"]);
 });
 test("un mot partiel retrouve tous les câbles sans exiger le nom exact", () => {
  const rows=[{name:"Câble chargeur",aliases:""},{name:"Câble HDMI",aliases:""},{name:"Type-C data cable",aliases:""},{name:"Chaussure",aliases:""}];
  expect(rank(rows,expand(tokens("câb")),["name","aliases"],[]).map(r=>r.row.name)).toEqual(expect.arrayContaining(["Câble chargeur","Câble HDMI","Type-C data cable"]));
 });
 test("explicit supplier mention creates relation across categories", () => expect(explicitKnowledgeLinks("Produit acheté chez Hope Store", "products:1",[{key:"suppliers:2",name:"Hope Store"}])).toEqual(["suppliers:2"]));
 test("similar topic does not invent a business relation", () => expect(explicitKnowledgeLinks("Un magasin chinois", "products:1",[{key:"suppliers:2",name:"Hope Store"}])).toEqual([]));
 test("self relation is excluded", () => expect(explicitKnowledgeLinks("Hope Store", "suppliers:2",[{key:"suppliers:2",name:"Hope Store"}])).toEqual([]));
});
