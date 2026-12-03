import { createFileRoute } from "@tanstack/react-router";
import { KeyRound } from "lucide-react";
import { PasswordRecoveryForm } from "@/components/PasswordRecoveryForm";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [
    { title: "Fanarenana tenimiafina — GMAMIKO33" },
    { name: "description", content: "Fanarenana kaonty mpianatra amin'ny kaody nomen'ny Admin." },
    { property: "og:title", content: "Fanarenana tenimiafina — GMAMIKO33" },
    { property: "og:description", content: "Fanamarinana kaody sy tenimiafina vaovao amin'ny GMAMIKO33." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: ResetPassword,
});

function ResetPassword() {
  return <main className="flex min-h-screen items-center justify-center px-5">
    <div className="w-full max-w-sm rounded-3xl border border-border bg-card p-6">
      <KeyRound className="mb-4 size-7 text-primary" />
      <h1 className="text-xl font-semibold">Fanarenana tenimiafina</h1>
      <PasswordRecoveryForm />
    </div>
  </main>;
}