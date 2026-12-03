import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, Loader2 } from "lucide-react";
import { requestPasswordRecovery, verifyPasswordRecovery, completePasswordRecovery } from "@/lib/password-recovery.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function PasswordRecoveryForm({ initialEmail = "", onBack }: { initialEmail?: string; onBack?: () => void }) {
  const [email, setEmail] = useState(initialEmail);
  const [step, setStep] = useState<"request" | "code" | "password" | "done">("request");
  const [code, setCode] = useState("");
  const [grant, setGrant] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sentAt, setSentAt] = useState(0);
  const request = useServerFn(requestPasswordRecovery);
  const verify = useServerFn(verifyPasswordRecovery);
  const complete = useServerFn(completePasswordRecovery);
  const send = async () => {
    setBusy(true); setError("");
    try {
      await request({ data: { email } });
      setSentAt(Date.now()); setCode(""); setGrant(""); setStep("code");
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  };
  const submit = async () => {
    if (step === "request") return send();
    setBusy(true); setError("");
    try {
      if (step === "code") {
        const result = await verify({ data: { email, code } });
        setGrant(result.grant); setCode(""); setStep("password");
      } else {
        await complete({ data: { email, grant, password, confirm } });
        setGrant(""); setPassword(""); setConfirm(""); setStep("done");
      }
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  };
  if (step === "done") return <div className="mt-5 space-y-4">
    <CheckCircle2 className="size-8 text-primary" />
    <p role="status" className="text-sm">Voavaly ny tenimiafinao. Afaka miditra amin'ny tenimiafina vaovao ianao.</p>
    {onBack ? <Button className="w-full" onClick={onBack}>Se connecter</Button> : <Button asChild className="w-full"><Link to="/etudiant">Se connecter</Link></Button>}
  </div>;
  return <form className="mt-5 space-y-4" onSubmit={e => { e.preventDefault(); void submit(); }}>
    {step === "request" ? <div className="space-y-2">
      <Label htmlFor="recovery-email">Mailaka (email)</Label>
      <Input id="recovery-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
    </div> : step === "code" ? <>
      <p role="status" className="text-sm text-muted-foreground">{sentAt > 0 ? "Nalefa tamin'ny Admin ny fangatahanao. Miandrasa ny kaody fanamarinana." : "Ampidiro ny mailaka sy ny kaody nomen'ny Admin."}</p>
      <p className="break-all text-sm font-medium">{email}</p>
      <Label htmlFor="recovery-code">Kaody fanamarinana (6 chiffres)</Label>
      <Input id="recovery-code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ""))} className="text-center text-xl tracking-widest" />
    </> : <>
      <Label htmlFor="recovery-password">Tenimiafina vaovao</Label>
      <Input id="recovery-password" type="password" autoComplete="new-password" minLength={6} maxLength={128} required value={password} onChange={e => setPassword(e.target.value)} />
      <Label htmlFor="recovery-confirm">Avereno ny tenimiafina</Label>
      <Input id="recovery-confirm" type="password" autoComplete="new-password" minLength={6} maxLength={128} required value={confirm} onChange={e => setConfirm(e.target.value)} />
    </>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <Button className="w-full" disabled={busy || (step === "code" && code.length !== 6) || (step === "password" && (password.length < 6 || password !== confirm))}>
      {busy && <Loader2 className="size-4 animate-spin" />}{step === "request" ? "Alefaso ny fangatahana" : step === "code" ? "Hamafiso" : "Tehirizo ny tenimiafina vaovao"}
    </Button>
    {step === "request" && <Button type="button" variant="outline" className="w-full" onClick={() => { if (!/\S+@\S+\.\S+/.test(email)) { setError("Ampidiro ny mailakao."); return; } setError(""); setStep("code"); }}>Efa manana kaody aho</Button>}
    {step === "code" && <Button type="button" variant="outline" className="w-full" disabled={busy} onClick={() => void send()}>Mangataka kaody vaovao</Button>}
    {onBack ? <Button type="button" variant="ghost" className="w-full" disabled={busy} onClick={onBack}>← Miverina amin'ny Se connecter</Button> : <Button asChild variant="ghost" className="w-full"><Link to="/etudiant">← Se connecter</Link></Button>}
  </form>;
}