import { createFileRoute } from "@tanstack/react-router";
import { useBank } from "@/lib/bank-store";

export const Route = createFileRoute("/accounts")({ component: AccountsPage });

const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });

function AccountsPage() {
  const { accounts, transactions } = useBank();
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">Accounts</h1>
      <div className="grid gap-4 md:grid-cols-3">
        {accounts.map((a) => (
          <div key={a.id} className="rounded-xl border border-border bg-card p-5" style={{ boxShadow: "var(--shadow-soft)" }}>
            <div className="text-xs uppercase tracking-wider text-muted-foreground">{a.type}</div>
            <div className="mt-1 font-medium">{a.name}</div>
            <div className="text-xs text-muted-foreground">{a.number}</div>
            <div className={`mt-4 text-2xl font-semibold ${a.balance < 0 ? "text-destructive" : ""}`}>{money(a.balance)}</div>
          </div>
        ))}
      </div>
      <div className="rounded-xl border border-border bg-card">
        <div className="px-5 py-4 border-b border-border font-medium">All transactions</div>
        <ul>
          {transactions.map((t) => {
            const acc = accounts.find((a) => a.id === t.accountId);
            return (
              <li key={t.id} className="px-5 py-3 flex items-center justify-between border-b border-border last:border-0">
                <div>
                  <div className="text-sm font-medium">{t.merchant}</div>
                  <div className="text-xs text-muted-foreground">{t.category} · {t.date} · {acc?.name}</div>
                </div>
                <div className={`text-sm font-medium ${t.amount < 0 ? "" : "text-emerald-600"}`}>
                  {t.amount < 0 ? "-" : "+"}{money(Math.abs(t.amount))}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}