import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { useBank } from "@/lib/bank-store";
import { ArrowUpRight, ArrowDownRight, Sparkles, TrendingUp, ArrowLeftRight, SlidersHorizontal, Receipt } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Dashboard,
});

function money(n: number) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

function Dashboard() {
  const { accounts, transactions, askAI } = useBank();
  const total = accounts.filter((a) => a.type !== "Credit").reduce((s, a) => s + a.balance, 0);

  const suggestions = [
    "Update my daily limit on the Sapphire card to $3,000",
    "Send $150 to Alex Rivera from checking",
    "Pay my rent bill of $2,100 from checking",
    "Show me last month's dining spend",
  ];

  return (
    <div className="space-y-8">
      <div>
        <div className="text-sm text-muted-foreground">Good afternoon, Jordan</div>
        <h1 className="text-3xl font-semibold tracking-tight">Welcome back.</h1>
      </div>

      <div
        className="rounded-2xl p-6 md:p-8 text-primary-foreground relative overflow-hidden"
        style={{ background: "var(--gradient-hero)", boxShadow: "var(--shadow-glow)" }}
      >
        <div className="flex items-start justify-between gap-6 flex-wrap">
          <div>
            <div className="text-xs uppercase tracking-widest opacity-70">Total balance</div>
            <div className="text-4xl md:text-5xl font-semibold mt-2">{money(total)}</div>
            <div className="flex items-center gap-1 text-sm mt-2 opacity-90">
              <TrendingUp className="h-4 w-4" /> +2.4% this month
            </div>
          </div>
          <div
            className="rounded-xl p-4 text-sm max-w-sm"
            style={{ background: "rgba(255,255,255,0.08)", backdropFilter: "blur(8px)" }}
          >
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-4 w-4" />
              <span className="font-medium">Ask Aria</span>
            </div>
            <p className="opacity-80 mb-3">Skip the menus. Tell me what you need in plain English.</p>
            <div className="flex flex-wrap gap-2">
              {suggestions.slice(0, 2).map((s) => (
                <button
                  key={s}
                  onClick={() => askAI(s)}
                  className="text-xs px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-left"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {accounts.map((a) => (
          <Link
            key={a.id}
            to="/accounts"
            className="rounded-xl border border-border bg-card p-5 hover:shadow-md transition-shadow"
            style={{ boxShadow: "var(--shadow-soft)" }}
          >
            <div className="text-xs uppercase tracking-wider text-muted-foreground">{a.type}</div>
            <div className="mt-1 font-medium">{a.name}</div>
            <div className="text-xs text-muted-foreground">{a.number}</div>
            <div className={`mt-4 text-2xl font-semibold ${a.balance < 0 ? "text-destructive" : ""}`}>
              {money(a.balance)}
            </div>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          { to: "/transfer", label: "Send money", icon: ArrowLeftRight },
          { to: "/limits", label: "Update limits", icon: SlidersHorizontal },
          { to: "/bills", label: "Pay a bill", icon: Receipt },
          { to: "/statements", label: "Statements", icon: TrendingUp },
        ].map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="rounded-xl border border-border bg-card p-4 flex items-center gap-3 hover:border-ring transition-colors"
          >
            <div className="h-10 w-10 rounded-lg bg-secondary grid place-items-center">
              <Icon className="h-5 w-5 text-secondary-foreground" />
            </div>
            <div className="text-sm font-medium">{label}</div>
          </Link>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-card">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <div className="font-medium">Recent activity</div>
          <Link to="/statements" className="text-xs text-primary hover:underline">View all</Link>
        </div>
        <ul>
          {transactions.slice(0, 6).map((t) => (
            <li key={t.id} className="px-5 py-3 flex items-center justify-between border-b border-border last:border-0">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-secondary grid place-items-center">
                  {t.amount < 0 ? (
                    <ArrowUpRight className="h-4 w-4 text-destructive" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4 text-emerald-600" />
                  )}
                </div>
                <div>
                  <div className="text-sm font-medium">{t.merchant}</div>
                  <div className="text-xs text-muted-foreground">{t.category} · {t.date}</div>
                </div>
              </div>
              <div className={`text-sm font-medium ${t.amount < 0 ? "" : "text-emerald-600"}`}>
                {t.amount < 0 ? "-" : "+"}
                {money(Math.abs(t.amount))}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
