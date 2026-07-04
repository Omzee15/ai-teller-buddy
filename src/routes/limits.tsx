import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useBank } from "@/lib/bank-store";
import { toast } from "sonner";
import { FormStyles } from "./transfer";

export const Route = createFileRoute("/limits")({ component: LimitsPage });

function LimitsPage() {
  const { cards, updateCardLimit, prefill, clearPrefill } = useBank();
  const [cardId, setCardId] = useState(cards[0]?.id ?? "");
  const card = cards.find((c) => c.id === cardId) ?? cards[0];
  const [daily, setDaily] = useState(String(card?.dailyLimit ?? 0));
  const [atm, setAtm] = useState(String(card?.atmLimit ?? 0));
  const [online, setOnline] = useState(String(card?.onlineLimit ?? 0));

  useEffect(() => {
    if (prefill["limits.cardId"]) setCardId(prefill["limits.cardId"]);
    if (prefill["limits.dailyLimit"]) setDaily(prefill["limits.dailyLimit"]);
    if (prefill["limits.atmLimit"]) setAtm(prefill["limits.atmLimit"]);
    if (prefill["limits.onlineLimit"]) setOnline(prefill["limits.onlineLimit"]);
  }, [prefill]);

  useEffect(() => {
    if (!card) return;
    setDaily(String(card.dailyLimit));
    setAtm(String(card.atmLimit));
    setOnline(String(card.onlineLimit));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cardId]);

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!card) return;
    updateCardLimit(card.id, "dailyLimit", Number(daily));
    updateCardLimit(card.id, "atmLimit", Number(atm));
    updateCardLimit(card.id, "onlineLimit", Number(online));
    toast.success("Limits updated");
    clearPrefill();
  }

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Spending limits</h1>
        <p className="text-sm text-muted-foreground mt-1">Adjust daily, ATM and online limits per card.</p>
      </div>
      <form onSubmit={save} className="rounded-xl border border-border bg-card p-6 space-y-4" style={{ boxShadow: "var(--shadow-soft)" }}>
        <label className="block">
          <span className="text-xs font-medium text-muted-foreground">Card</span>
          <select value={cardId} onChange={(e) => setCardId(e.target.value)} className="input mt-1">
            {cards.map((c) => (
              <option key={c.id} value={c.id}>{c.name} •••• {c.last4}</option>
            ))}
          </select>
        </label>
        <LimitField label="Daily limit" value={daily} onChange={setDaily} />
        <LimitField label="ATM withdrawal limit" value={atm} onChange={setAtm} />
        <LimitField label="Online purchase limit" value={online} onChange={setOnline} />
        <button className="btn-primary w-full">Save limits</button>
      </form>
      <FormStyles />
    </div>
  );
}

function LimitField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-muted-foreground">{label} (USD)</span>
      <input type="number" min="0" step="50" value={value} onChange={(e) => onChange(e.target.value)} className="input mt-1" />
    </label>
  );
}