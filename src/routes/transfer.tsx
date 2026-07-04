import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useBank } from "@/lib/bank-store";
import { toast } from "sonner";

export const Route = createFileRoute("/transfer")({ component: TransferPage });

function TransferPage() {
  const { accounts, payees, transfer, prefill, clearPrefill } = useBank();
  const [fromAccountId, setFromAccountId] = useState(accounts[0]?.id ?? "");
  const [payeeId, setPayeeId] = useState(payees[0]?.id ?? "");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (prefill["transfer.fromAccountId"]) setFromAccountId(prefill["transfer.fromAccountId"]);
    if (prefill["transfer.payeeId"]) setPayeeId(prefill["transfer.payeeId"]);
    if (prefill["transfer.amount"]) setAmount(prefill["transfer.amount"]);
    if (prefill["transfer.note"]) setNote(prefill["transfer.note"]);
  }, [prefill]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const n = Number(amount);
    if (!n || n <= 0) return toast.error("Enter a valid amount");
    transfer(fromAccountId, payeeId, n, note);
    toast.success(`Sent $${n.toLocaleString()}`);
    setAmount("");
    setNote("");
    clearPrefill();
  }

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">Send money</h1>
      <form onSubmit={submit} className="rounded-xl border border-border bg-card p-6 space-y-4" style={{ boxShadow: "var(--shadow-soft)" }}>
        <label className="block">
          <span className="text-xs font-medium text-muted-foreground">From account</span>
          <select value={fromAccountId} onChange={(e) => setFromAccountId(e.target.value)} className="input mt-1">
            {accounts.filter((a) => a.type !== "Credit").map((a) => (
              <option key={a.id} value={a.id}>{a.name} — {a.number}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-xs font-medium text-muted-foreground">To payee</span>
          <select value={payeeId} onChange={(e) => setPayeeId(e.target.value)} className="input mt-1">
            {payees.map((p) => (
              <option key={p.id} value={p.id}>{p.name} ({p.bank} {p.account})</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-xs font-medium text-muted-foreground">Amount (USD)</span>
          <input type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className="input mt-1" placeholder="0.00" />
        </label>
        <label className="block">
          <span className="text-xs font-medium text-muted-foreground">Note (optional)</span>
          <input value={note} onChange={(e) => setNote(e.target.value)} className="input mt-1" placeholder="e.g. Rent split" />
        </label>
        <button className="btn-primary w-full">Send transfer</button>
      </form>
      <FormStyles />
    </div>
  );
}

export function FormStyles() {
  return (
    <style>{`
      .input { width:100%; border:1px solid var(--input); background: var(--background); border-radius: 0.5rem; padding: 0.55rem 0.75rem; font-size: 0.875rem; outline: none; color: var(--foreground); }
      .input:focus { border-color: var(--ring); box-shadow: 0 0 0 3px color-mix(in oklch, var(--ring) 25%, transparent); }
      .btn-primary { background: var(--gradient-hero); color: var(--primary-foreground); border-radius: 0.5rem; padding: 0.6rem 1rem; font-size: 0.875rem; font-weight: 500; width: 100%; }
      .btn-primary:hover { opacity: 0.95; }
    `}</style>
  );
}