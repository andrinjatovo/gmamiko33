import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Check, Copy, Eye, KeyRound, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { adminPasswordRecoveries, adminRevealRecoveryCode, adminMarkRecoveryHandled } from "@/lib/password-recovery.functions";
import { useAdminCode } from "@/hooks/use-admin-code";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin_/recuperation")({
  head: () => ({ meta: [
    { title: "Fanarenana kaonty — Admin GMAMIKO33" },
    { name: "description", content: "Fangatahana fanarenana tenimiafina mpianatra, fanamarinana sy kaody Admin." },
    { property: "og:title", content: "Fanarenana kaonty — Admin GMAMIKO33" },
    { property: "og:description", content: "Fitantanana azo antoka ny fangatahana fanarenana kaonty." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: AdminRecovery,
});

const statuses: Record<string, string> = { pending: "Miandry", handled: "Kaody nampitaina", verified: "Kaody voamarina", processing: "Eo am-panovana", used: "Vita", invalidated: "Nofoanana", locked: "Voasakana" };

function AdminRecovery() {
  const { code, ready } = useAdminCode();
  const [revealed, setRevealed] = useState<Record<string, { code: string; expires: number }>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const qc = useQueryClient();
  const fetchRows = useServerFn(adminPasswordRecoveries);
  const reveal = useServerFn(adminRevealRecoveryCode);
  const handled = useServerFn(adminMarkRecoveryHandled);
  const query = useQuery({ queryKey: ["admin-password-recoveries"], enabled: ready && Boolean(code), queryFn: () => {
    if (!code) throw new Error("Mila kaody Admin.");
    return fetchRows({ data: { adminCode: code } });
  }, refetchInterval: 15000 });
  const action = async (id: string, type: "reveal" | "handled" | "copy") => {
    if (!code) return;
    setBusy(id);
    try {
      if (type === "handled") {
        await handled({ data: { adminCode: code, id } });
        await qc.invalidateQueries({ queryKey: ["admin-password-recoveries"] });
      } else {
        // Always re-authorize and check expiry before displaying or copying.
        const result = await reveal({ data: { adminCode: code, id } });
        setRevealed(current => ({ ...current, [id]: { code: result.code, expires: Date.now() + 30000 } }));
        if (type === "copy") { await navigator.clipboard.writeText(result.code); toast.success("Voakopia ny kaody"); }
      }
    } catch (e) { toast.error((e as Error).message); }
    finally { setBusy(null); }
  };
  if (!ready) return null;
  return <main className="mx-auto min-h-screen max-w-3xl px-4 pb-16 pt-5">
    <Link to="/admin" className="mb-5 inline-flex items-center gap-2 text-sm text-muted-foreground"><ArrowLeft className="size-4" /> Fitantanana</Link>
    <header className="flex items-start justify-between gap-3">
      <div><KeyRound className="mb-3 size-7 text-primary" /><h1 className="text-2xl font-bold">Fanarenana tenimiafina</h1><p className="mt-1 text-sm text-muted-foreground">Fangatahana mpianatra</p></div>
      <Button size="icon" variant="outline" aria-label="Havaozy" disabled={!code || query.isFetching} onClick={() => void query.refetch()}><RefreshCw className="size-4" /></Button>
    </header>
    {!code ? <p className="mt-6"><Link to="/admin" className="text-primary">Midira amin'ny Admin</Link></p> : query.isLoading ? <Loader2 className="mx-auto mt-10 size-6 animate-spin text-primary" /> : query.error ? <p role="alert" className="mt-6 text-destructive">{query.error.message}</p> : <div className="mt-6 space-y-3">
      {!query.data?.length && <p className="text-sm text-muted-foreground">Tsy misy fangatahana.</p>}
      {query.data?.map(row => {
        const expired = Date.parse(row.expires_at) <= Date.now();
        const active = !expired && ["pending", "handled"].includes(row.status);
        const visible = active && (revealed[row.id]?.expires ?? 0) > Date.now();
        return <article key={row.id} className="rounded-lg border border-border bg-card p-4">
          <h2 className="break-all font-semibold">{row.email}</h2>
          <p className="mt-1 text-xs text-muted-foreground">{new Date(row.created_at).toLocaleString("fr-FR")} · {expired && ["pending", "handled", "verified"].includes(row.status) ? "Lany daty" : statuses[row.status]}</p>
          <p className="mt-1 text-xs text-muted-foreground">Farany : {new Date(row.expires_at).toLocaleTimeString("fr-FR")} · {row.attempts}/5 diso</p>
          {active && <div className="mt-3 flex flex-wrap items-center gap-2">
            {visible && <output aria-label="Kaody fanamarinana" className="mr-2 font-mono text-xl text-primary">{revealed[row.id]?.code}</output>}
            <Button size="sm" variant="outline" disabled={busy === row.id} onClick={() => void action(row.id, "reveal")}><Eye className="size-4" /> Asehoy ny kaody</Button>
            <Button size="icon" variant="outline" aria-label="Kopia ny kaody" disabled={busy === row.id} onClick={() => void action(row.id, "copy")}><Copy className="size-4" /></Button>
            {row.status === "pending" && <Button size="sm" disabled={busy === row.id} onClick={() => void action(row.id, "handled")}><Check className="size-4" /> Efa nampitaina</Button>}
          </div>}
        </article>;
      })}
    </div>}
  </main>;
}