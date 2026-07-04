import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useBank } from "@/lib/bank-store";
import { toast } from "sonner";
import { FormStyles } from "./transfer";

export const Route = createFileRoute("/bills")({ component: BillsPage });

const billers = ["Con Edison", "Verizon Wireless", "Skyline Apts Rent", "State Farm Insurance", "Spectrum Internet"];

function BillsPage() {
  const { accounts, payBill, prefill, clearPrefill } = useBank();
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? "");
  const [biller, setBiller] = useState(billers[0]);
  const [amount, setAmount] = useState("");

  useEffect(() => {
    if (prefill["bills.accountId"]) setAccountId(prefill["bills.accountId"]);
    if (prefill["bills.biller"]) setBiller(prefill["bills.biller"]);
    if (prefill["bills.amount"]) setAmount(prefill["bills.amount"]);
  }, [prefill]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const n = Number(amount);
    if (!n || n <= 0) return toast.error("Enter a valid amount");
    payBill(accountId, biller, n);
    toast.success(`Paid $${n.toLocaleString()} to ${biller}`);
    setAmount("");
    clearPrefill();
  }

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">Pay a bill</h1>
      <form onSubmit={submit} className="rounded-xl border border-border bg-card p-6 space-y-4" style={{ boxShadow: "var(--shadow-soft)" }}>
        <label className="block">
          <span className="text-xs font-medium text-muted-foreground">From account</span>
          <select value={accountId} onChange={(e) => setAccountId(e.target.value)} className="input mt-1">
            {accounts.filter((a) => a.type !== "Credit").map((a) => (
              <option key={a.id} value={a.id}>{a.name} — {a.number}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-xs font-medium text-muted-foreground">Biller</span>
          <select value={biller} onChange={(e) => setBiller(e.target.value)} className="input mt-1">
            {billers.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="text-xs font-medium text-muted-foreground">Amount (USD)</span>
          <input type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className="input mt-1" placeholder="0.00" />
        </label>
        <button className="btn-primary w-full">Pay bill</button>
      </form>
      <FormStyles />
    </div>
  );
}