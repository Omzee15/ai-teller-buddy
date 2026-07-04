import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Wallet,
  ArrowLeftRight,
  CreditCard,
  SlidersHorizontal,
  FileText,
  Receipt,
  UserCog,
  Sparkles,
} from "lucide-react";
import type { ReactNode } from "react";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/accounts", label: "Accounts", icon: Wallet },
  { to: "/transfer", label: "Transfer", icon: ArrowLeftRight },
  { to: "/cards", label: "Cards", icon: CreditCard },
  { to: "/limits", label: "Limits", icon: SlidersHorizontal },
  { to: "/bills", label: "Bills", icon: Receipt },
  { to: "/statements", label: "Statements", icon: FileText },
  { to: "/profile", label: "Profile", icon: UserCog },
] as const;

export function BankLayout({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      <aside
        className="hidden md:flex w-64 flex-col text-sidebar-foreground"
        style={{ background: "var(--sidebar)" }}
      >
        <div className="px-6 py-6 flex items-center gap-2">
          <div
            className="h-9 w-9 rounded-xl grid place-items-center text-sidebar-primary-foreground"
            style={{ background: "var(--gradient-gold)" }}
          >
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="text-base font-semibold tracking-tight">Aria Bank</div>
            <div className="text-[11px] uppercase tracking-wider opacity-60">AI-first banking</div>
          </div>
        </div>
        <nav className="mt-2 px-3 flex-1">
          {nav.map(({ to, label, icon: Icon }) => {
            const active = pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm mb-1 transition-colors ${
                  active
                    ? "bg-[var(--sidebar-accent)] text-sidebar-accent-foreground"
                    : "hover:bg-[var(--sidebar-accent)]/50"
                }`}
              >
                <Icon className="h-4 w-4 opacity-80" />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 m-3 rounded-xl text-xs" style={{ background: "var(--sidebar-accent)" }}>
          <div className="font-medium mb-1">Ask Aria</div>
          <div className="opacity-70">
            Try “Update my daily limit on the Sapphire card to $3,000”.
          </div>
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <div className="max-w-6xl mx-auto px-6 md:px-10 py-8">{children}</div>
      </main>
    </div>
  );
}