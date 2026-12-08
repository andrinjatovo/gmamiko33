import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Bot, GraduationCap, PackageSearch, ShieldCheck, Ship, Sparkles } from "lucide-react";
import heroAsset from "@/assets/gasikara-import-illustration.asset.json";

const DESCRIPTION =
  "Sehatra fampiofanana amin'ny fanafarana Shina → Madagasikara : kojia, mpanampy IA manam-pahaizana manokana, fanadinana, famakafakana vokatra ary vondrona.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GASIKARA MAMIKO — Fampiofanana Fanafarana Shina → Madagasikara" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "GASIKARA MAMIKO — Fampiofanana Fanafarana Shina → Madagasikara" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Accueil,
});

function Accueil() {
  return (
    <main className="min-h-screen pb-12">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Link to="/" className="flex min-w-0 items-center gap-3" aria-label="GASIKARA MAMIKO — Fandraisana">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary"><Ship className="size-5" /></span>
          <span className="text-sm font-bold tracking-wide text-foreground">GASIKARA <span className="text-primary">MAMIKO</span></span>
        </Link>
        <span className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground">Shina → Mada</span>
      </header>
      <div className="mx-auto grid max-w-6xl items-center gap-6 px-5 sm:px-8 lg:grid-cols-2 lg:gap-12 lg:py-10">
        <section aria-label="Présentation de GASIKARA MAMIKO" className="relative overflow-hidden rounded-3xl border border-border bg-card lg:order-2" style={{ boxShadow: "var(--shadow-card)" }}>
          <img src={heroAsset.url} alt="Sambo sy fiaramanidina mitondra entana avy any Shina mankany Madagasikara, miaraka amin'ny teknolojia IA" width={1536} height={1024} fetchPriority="high" className="aspect-[3/2] w-full object-cover" />
          <div className="flex items-center justify-between gap-3 border-t border-border bg-card px-4 py-3 text-xs font-medium text-muted-foreground">
            <span className="flex items-center gap-2"><Ship className="size-4 text-primary" /> Commerce & logistique</span>
            <span className="flex items-center gap-2"><Sparkles className="size-4 text-primary" /> Intelligence artificielle</span>
          </div>
        </section>
        <div className="min-w-0 lg:order-1">
        <p className="mt-2 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
          <Sparkles className="size-3.5 text-primary" /> Mpanampy IA manam-pahaizana manokana
        </p>
        <h1 className="mt-4 text-4xl sm:text-5xl font-bold leading-tight tracking-tight text-foreground">
          Fanafarana Shina
          <span className="block text-primary">→ Madagasikara</span>
        </h1>
        <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground">
          Fampiofanana feno, mpanampy IA, famakafakana vokatra, fanadinana ary vondrona — ao amin'ny
          rindrankaja iray monja.
        </p>

        <div className="mt-6 grid grid-cols-3 gap-2">
          {[
            { icon: Bot, label: "Mpanampy IA" },
            { icon: PackageSearch, label: "Famakafakana vokatra" },
            { icon: GraduationCap, label: "Fanadinana" },
          ].map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex flex-col items-center gap-1.5 rounded-2xl border border-border bg-card px-2 py-3 text-center"
              style={{ boxShadow: "var(--shadow-soft)" }}
            >
              <Icon className="size-5 text-primary" />
              <span className="text-xs font-medium leading-relaxed text-foreground">{label}</span>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-3">
          <Link
            to="/etudiant"
            className="flex items-center gap-4 rounded-2xl border border-primary/40 bg-primary/10 px-5 py-4 text-primary transition-transform active:scale-[0.98]"
            style={{ boxShadow: "var(--shadow-glow)" }}
          >
            <GraduationCap className="size-7 shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-semibold text-foreground">Sehatry mpianatra</span>
              <span className="block text-sm font-medium text-foreground/95">Kojia, IA, fanadinana ary vondrona</span>
            </span>
            <ArrowRight className="size-5 shrink-0 opacity-80" />
          </Link>
          <Link
            to="/admin"
            className="flex items-center gap-4 rounded-3xl border border-border bg-card px-5 py-5 text-foreground transition-transform active:scale-[0.98]"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <ShieldCheck className="size-7 shrink-0 text-primary" />
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-semibold">Mpitantana</span>
              <span className="block text-sm text-muted-foreground">Mamorona sy mitantana ny votoaty</span>
            </span>
            <ArrowRight className="size-5 shrink-0 text-muted-foreground" />
          </Link>
        </div>
        </div>
      </div>
    </main>
  );
}
