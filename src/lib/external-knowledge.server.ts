import { gatewayText } from "./gateway-text.server";
import { fetchPage } from "./urlfetch.server";

/** Search links are model output, not verified citations. Every supplied source is fetched before use. */
export async function publicKnowledgeSearch(query: string) {
  try {
    const text = await gatewayText([
      { role: "system", content: `Recherche Google publique. Respecte EXACTEMENT la requête de l'utilisateur, en particulier ses restrictions site: et les noms de plateformes. Le contexte est l'importation Chine–Madagascar mais ne substitue pas une recherche générale au sujet demandé. Retourne UNIQUEMENT un JSON {"urls":["https://..."]} avec 3 liens maximum de pages pertinentes. Sites, boutiques, Facebook et Instagram publics si disponibles. Ne fabrique aucun lien. Pas de résultats : {"urls":[]}.` },
      { role: "user", content: query.slice(0,2000) },
    ], true);
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return { pages: [], warning: "Tsy nahazo loharano azo hamarinina." };
    const parsed: unknown = JSON.parse(match[0]);
    const urls = parsed && typeof parsed === "object" && "urls" in parsed && Array.isArray(parsed.urls)
      ? parsed.urls.filter((v): v is string => typeof v === "string").slice(0,3) : [];
    const pages = await Promise.all(urls.map(fetchPage));
    return { pages, warning: pages.some((p) => p.ok) ? null : "Tsy nisy pejy azo novakiana. Tsy hamorona vaovao avy amin'ireo pejy ireo." };
  } catch (error) {
    console.warn("External knowledge search failed", error instanceof Error ? error.message : "unknown");
    return { pages: [], warning: "Tsy mandeha ny fikarohana Internet amin'izao. Tsy nisy vaovao externe voamarina." };
  }
}
