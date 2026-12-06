"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

/** Copia o e-mail — para quem usa outro provedor que não o Gmail. */
export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(email).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        });
      }}
      aria-label={copied ? "E-mail copiado" : "Copiar e-mail"}
      title={copied ? "Copiado!" : "Copiar e-mail"}
      className="flex h-[56px] w-[56px] items-center justify-center border-2 border-ink transition-colors hover:border-signal hover:bg-signal hover:text-white"
    >
      {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
    </button>
  );
}
