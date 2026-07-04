import { createFileRoute } from "@tanstack/react-router";
import { useBank } from "@/lib/bank-store";
import { Snowflake, CreditCard as CardIcon } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/cards")({ component: CardsPage });

function CardsPage() {
  const { cards, toggleFreeze } = useBank();
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">Your cards</h1>
      <div className="grid gap-6 md:grid-cols-2">
        {cards.map((c) => (
          <div key={c.id} className="space-y-3">
            <div
              className="rounded-2xl aspect-[1.6/1] p-5 text-white flex flex-col justify-between relative overflow-hidden"
              style={{ background: "var(--gradient-card)", boxShadow: "var(--shadow-soft)" }}
            >
              <div className="flex items-center justify-between">
                <div className="text-xs uppercase tracking-widest opacity-70">{c.type}</div>
                <CardIcon className="h-5 w-5 opacity-70" />
              </div>
              <div>
                <div className="text-lg tracking-widest font-mono">•••• {c.last4}</div>
                <div className="flex items-center justify-between mt-2 text-sm">
                  <div>{c.name}</div>
                  <div className="opacity-80">{c.network}</div>
                </div>
              </div>
              {c.frozen && (
                <div className="absolute inset-0 grid place-items-center bg-black/40 backdrop-blur-sm">
                  <div className="flex items-center gap-2 text-white text-sm"><Snowflake className="h-4 w-4" /> Frozen</div>
                </div>
              )}
            </div>
            <div className="flex items-center justify-between text-sm">
              <div className="text-muted-foreground">Daily ${c.dailyLimit.toLocaleString()} · ATM ${c.atmLimit.toLocaleString()} · Online ${c.onlineLimit.toLocaleString()}</div>
              <button
                onClick={() => { toggleFreeze(c.id); toast.success(c.frozen ? "Card unfrozen" : "Card frozen"); }}
                className="text-xs px-3 py-1.5 rounded-md border border-border hover:bg-secondary"
              >
                {c.frozen ? "Unfreeze" : "Freeze"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}