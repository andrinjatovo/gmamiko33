import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, BookOpen, Loader2, LogIn, Plane, Search, Ship } from "lucide-react";
import { searchWeight } from "@/lib/weight.functions";
import { getStudentSession } from "@/lib/student-auth.functions";
import { getDeviceHash } from "@/lib/device-id";
import { useLang } from "@/hooks/use-lang";
import { CreditBadge } from "@/components/CreditBadge";
import { PaywallDialog, isPaywallError } from "@/components/PaywallDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/etudiant_/lanja")({
  head: () => ({
    meta: [
      { title: "Lanja & Volume — Sehatry mpianatra GMAMIKO33" },
      { name: "description", content: "Tadiavo ny lanja (fiaramanidina) sy ny volume (sambo) an'ny vokatra avy any Chine." },
      { property: "og:title", content: "Recherche Poids & Volume — GMAMIKO33" },
      { property: "og:description", content: "Poids avion et volume maritime des produits importés de Chine." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WeightSearch,
});

type SearchResponse = Awaited<ReturnType<typeof searchWeight>>;
type Result = SearchResponse["results"][number];

const fmt = (n: number, d = 2) => n.toLocaleString("fr-FR", { maximumFractionDigits: d });

function Status({ kind }: { kind: "real" | "est" | "none" }) {
  const { t } = useLang();
  const map = {
    real: ["✅", t("ANGONA MARINA", "DONNÉE RÉELLE"), "text-mada"],
    est: ["⚠️", t("VINAVINA IA", "ESTIMATION IA"), "text-primary"],
    none: ["❌", t("TSY MISY NY VAOVAO", "INFORMATION NON DISPONIBLE"), "text-muted-foreground"],
  } as const;
  const [icon, label, color] = map[kind];
  return <span className={`text-xs font-bold ${color}`}>{icon} {label}</span>;
}

function TransportBlock({ result, air }: { result: Result; air: boolean }) {
  const { t } = useLang();
  const realValue = air ? result.weightKg : result.volumeCm3;
  const estimatedValue = air ? result.estimate?.weightKg : result.estimate?.volumeCm3;
  const value = realValue ?? estimatedValue ?? null;
  const cost = air ? result.airCostAr : result.seaCostUsd;
  const delay = air ? result.airDelay : result.seaDelay;
  const rate = air ? result.airRateArKg : result.seaRateUsdM3;
  const Icon = air ? Plane : Ship;
  const kind = realValue != null ? "real" : estimatedValue != null ? "est" : "none";

  return (
    <section className="rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)]">
      <h3 className="mb-3 flex items-center gap-2 font-semibold">
        <Icon className="size-5 text-primary" />
        {air ? t("FIARAMANIDINA — LANJA (KG)", "AVION — POIDS (KG)") : t("SAMBO — VOLUME (CM³ / M³)", "MARITIME — VOLUME (CM³ / M³)")}
      </h3>
      <Status kind={kind} />
      {value != null ? (
        <p className="mt-1 text-2xl font-bold">
          {air ? `${fmt(value)} kg` : `${fmt(value, 0)} cm³ · ${fmt(value / 1e6, 4)} m³`}
        </p>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">{t("Tsy misy lanja na volume voatahiry na vinavina azo ampiasaina.", "Aucun poids ou volume enregistré, ni estimation disponible.")}</p>
      )}
      {!air && !result.dims && result.dimensionsText ? (
        <p className="mt-1 text-sm text-muted-foreground">{t("Habe voasoratra", "Dimensions notées")} : {result.dimensionsText}</p>
      ) : null}
      {!air && (result.dims ?? result.estimate?.dims) ? (
        <p className="mt-1 text-sm text-muted-foreground">
          {(result.dims ?? result.estimate?.dims)!.l} × {(result.dims ?? result.estimate?.dims)!.w} × {(result.dims ?? result.estimate?.dims)!.h} cm
        </p>
      ) : null}

      <div className="mt-3 space-y-1 border-t border-border pt-3 text-sm">
        <p className="font-medium">E-SOA — {t("tarif voatahiry", "tarif enregistré")}</p>
        <p className="text-muted-foreground">
          {rate != null
            ? air ? `${fmt(rate, 0)} Ar/kg` : `${fmt(rate, 0)} USD/m³`
            : t("Tarif : TSY MISY", "Tarif : INFORMATION NON DISPONIBLE")}
        </p>
        <p className="font-semibold text-primary">
          {cost != null
            ? `${t("Sarany kajiana", "Frais calculés")} : ${air ? `${fmt(cost, 0)} Ar` : `${fmt(cost)} USD`}`
            : t("Sarany : TSY MISY", "Frais : INFORMATION NON DISPONIBLE")}
        </p>
        <p className="text-muted-foreground">
          {delay ? `${t("Fe-potoana", "Délai")} : ${delay}` : `${t("Fe-potoana", "Délai")} : ${t("TSY MISY", "INFORMATION NON DISPONIBLE")}`}
        </p>
      </div>
    </section>
  );
}

function WeightSearch() {
  const { t } = useLang();
  const qc = useQueryClient();
  const inFlight = useRef(false);
  const [me, setMe] = useState<string | null>(null);
  const [meLoading, setMeLoading] = useState(true);
  const [paywall, setPaywall] = useState(false);
  const [q, setQ] = useState("");
  const [response, setResponse] = useState<SearchResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    getStudentSession({ data: { deviceHash: getDeviceHash() } })
      .then((p) => setMe(p.display_name))
      .catch(() => setMe(null))
      .finally(() => setMeLoading(false));
  }, []);

  const handleErr = (error: unknown) => {
    if (isPaywallError(error)) {
      setErr("");
      setPaywall(true);
    } else setErr(error instanceof Error ? error.message : "Erreur");
  };

  const run = async (event?: React.FormEvent) => {
    event?.preventDefault();
    if (!q.trim() || inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setErr("");
    setResponse(null);
    const requestId = crypto.randomUUID();
    try {
      const result = await searchWeight({ data: { query: q, requestId } });
      setResponse(result);
      if (me) qc.invalidateQueries({ queryKey: ["my-account", me] });
    } catch (error) {
      handleErr(error);
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };

  if (meLoading)
    return <div className="flex min-h-screen items-center justify-center"><Loader2 className="size-7 animate-spin text-primary" /></div>;

  if (!me)
    return (
      <main className="flex min-h-screen flex-col items-center justify-center px-5">
        <div className="w-full max-w-sm rounded-3xl border border-border bg-card p-6 text-center" style={{ boxShadow: "var(--shadow-card)" }}>
          <LogIn className="mx-auto mb-3 size-8 text-primary" />
          <h1 className="text-lg font-semibold">{t("Midira aloha", "Connectez-vous d'abord")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("Mila kaonty mpianatra ny fikarohana Lanja & Volume.", "La recherche Poids & Volume nécessite un compte étudiant.")}</p>
          <Button asChild className="mt-4 w-full"><Link to="/etudiant">{t("Ho any amin'ny sehatry mpianatra", "Aller à l'espace étudiant")}</Link></Button>
        </div>
      </main>
    );

  const results = response?.results ?? [];
  const chargeLabel = response?.charge === "credit"
    ? t("1 crédit no nesorina.", "1 crédit débité.")
    : response?.charge === "free_estimate"
      ? t("Maimaim-poana ity fikarohana vinavina ity.", "Cette recherche avec estimation est gratuite.")
      : response?.charge === "duplicate"
        ? t("Tsy nisy crédit nesorina indray.", "Aucun nouveau crédit débité pour cette recherche.")
        : t("Tsy nisy crédit nesorina.", "Aucun crédit débité.");

  return (
    <main className="mx-auto min-h-screen w-full max-w-4xl px-4 pb-28 pt-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <Link to="/etudiant" className="inline-flex items-center gap-2 text-sm text-muted-foreground"><ArrowLeft className="size-4" /> {t("Sehatry mpianatra", "Espace étudiant")}</Link>
        <CreditBadge studentName={me} onClick={() => setPaywall(true)} />
      </div>
      <PaywallDialog studentName={me} open={paywall} onOpenChange={setPaywall} />
      <h1 className="text-2xl font-bold">{t("Lanja & Volume", "Poids & Volume")}</h1>
      <p className="mb-1 text-sm text-muted-foreground">{t("Soraty teny iray na ampahan'anarana amin'ny malagasy, frantsay, anglisy, sinoa na anarana Pinduoduo/1688/Taobao/SHEIN.", "Saisissez un mot ou une partie du nom en malgache, français, anglais, chinois ou un nom Pinduoduo/1688/Taobao/SHEIN.")}</p>
      <p className="mb-4 text-xs text-muted-foreground">{t("Angona marina : 1 crédit. Vinavina ihany : 2 maimaim-poana, ny faha-3 isaky ny vondrona no 1 crédit. Tsy misy vokatra : maimaim-poana.", "Donnée réelle : 1 crédit. Estimation seule : 2 gratuites, puis la 3e de chaque groupe coûte 1 crédit. Aucun résultat utile : gratuit.")}</p>
      <form onSubmit={run} className="mb-5 flex gap-2">
        <Input value={q} onChange={(event) => setQ(event.target.value)} placeholder="câble, kiraro, shoes, 女鞋…" aria-label="Produit recherché" />
        <Button type="submit" disabled={busy} aria-label="Rechercher">{busy ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}</Button>
      </form>
      {err ? <p className="mb-3 text-sm text-destructive">{err}</p> : null}

      {response ? (
        <>
          <div className="mb-4 rounded-xl border border-border bg-card px-3 py-2 text-sm" role="status">{chargeLabel}</div>
          {response.estimateWarning ? <p className="mb-3 text-sm text-primary">⚠️ {response.estimateWarning}</p> : null}
          {response.semanticWarning ? <p className="mb-3 text-xs text-muted-foreground">{response.semanticWarning}</p> : null}
          {!results.length ? (
            <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">{t(`Tsy hita vokatra azo ampiasaina ho an'ny « ${q} ».`, `Aucun résultat utile trouvé pour « ${q} ».`)}</p>
          ) : (
            <div className="space-y-5">
              {results.map((result) => (
                <article key={result.id} className="rounded-3xl border border-border bg-background p-3 sm:p-4">
                  <h2 className="text-lg font-semibold">{result.name}</h2>
                  {result.names.length ? <p className="mb-3 text-xs text-muted-foreground">{result.names.join(" · ")}</p> : null}
                  <div className="mt-3 grid gap-3 md:grid-cols-2">
                    <TransportBlock result={result} air />
                    <TransportBlock result={result} air={false} />
                  </div>
                  {result.estimate?.note ? <p className="mt-3 text-xs text-primary">⚠️ {result.estimate.note}</p> : null}
                  {result.advice ? <p className="mt-3 rounded-xl bg-card p-3 text-sm">{result.advice}</p> : null}
                </article>
              ))}
            </div>
          )}
          {response.knowledge.length ? (
            <section className="mt-6">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><BookOpen className="size-4 text-primary" /> {t("Fahalalana mifandraika", "Connaissances associées")}</h2>
              <div className="grid gap-2">
                {response.knowledge.map((entry) => (
                  <div key={entry.id} className="rounded-xl border border-border bg-card p-3">
                    <p className="text-sm font-medium">{entry.title} <span className="text-xs text-muted-foreground">· {entry.category}</span></p>
                    <p className="mt-1 text-xs text-muted-foreground">{entry.excerpt}</p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
        </>
      ) : null}
    </main>
  );
}
