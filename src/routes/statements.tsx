import { createFileRoute } from "@tanstack/react-router";
import { useBank } from "@/lib/bank-store";
import { useMemo } from "react";

export const Route = createFileRoute("/statements")({ component: StatementsPage });

const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });

function StatementsPage() {
  const { transactions } = useBank();
  const byCategory = useMemo(() => {
    const out: Record<string, number> = {};
    for (const t of transactions) {
      if (t.amount < 0) out[t.category] = (out[t.category] ?? 0) + Math.abs(t.amount);
    }
    return Object.entries(out).sort((a, b) => b[1] - a[1]);
  }, [transactions]);

  const total = byCategory.reduce((s, [, v]) => s + v, 0);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">Statements & insights</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5" style={{ boxShadow: "var(--shadow-soft)" }}>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Spend this period</div>
          <div className="text-3xl font-semibold mt-1">{money(total)}</div>
          <div className="mt-4 space-y-2">
            {byCategory.map(([cat, v]) => (
              <div key={cat}>
                <div className="flex justify-between text-xs mb-1"><span>{cat}</span><span>{money(v)}</span></div>
                <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                  <div className="h-full" style={{ width: `${(v / Math.max(total,1)) * 100}%`, background: "var(--gradient-hero)" }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-5" style={{ boxShadow: "var(--shadow-soft)" }}>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Monthly statements</div>
          <ul className="mt-3 space-y-2 text-sm">
            {["June 2026", "May 2026", "April 2026", "March 2026"].map((m) => (
              <li key={m} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <span>{m}</span>
                <button className="text-xs text-primary hover:underline">Download PDF</button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}