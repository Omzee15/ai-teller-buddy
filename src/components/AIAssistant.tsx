import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Sparkles, Send, X, Loader2 } from "lucide-react";
import { useBank, bankSnapshot } from "@/lib/bank-store";
import { toast } from "sonner";

type Msg = { role: "user" | "assistant"; content: string };

type ClientAction =
  | { type: "navigate"; to: string; reason?: string }
  | { type: "prefill"; field: string; value: string }
  | { type: "update_card_limit"; cardId: string; kind: "dailyLimit" | "atmLimit" | "onlineLimit"; value: number }
  | { type: "toggle_freeze"; cardId: string }
  | { type: "transfer"; fromAccountId: string; payeeId: string; amount: number; note?: string }
  | { type: "pay_bill"; accountId: string; biller: string; amount: number };

export function AIAssistant() {
  const navigate = useNavigate();
  const {
    aiOpen,
    setAiOpen,
    consumePending,
    pendingUserMessage,
    setPrefill,
    updateCardLimit,
    toggleFreeze,
    transfer,
    payBill,
  } = useBank();

  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Hi, I'm Aria — your AI banker. Tell me what you'd like to do, like “update my daily limit” or “send $50 to Alex”, and I'll walk you through it.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (aiOpen) setTimeout(() => inputRef.current?.focus(), 50);
  }, [aiOpen]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    const next: Msg[] = [...messages, { role: "user", content: trimmed }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: next, snapshot: bankSnapshot() }),
      });
      const data = (await res.json()) as { text: string; actions: ClientAction[] };
      for (const a of data.actions ?? []) applyAction(a);
      setMessages((m) => [...m, { role: "assistant", content: data.text || "Done." }]);
    } catch (e) {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "Sorry — I couldn't reach the AI service. Try again in a moment." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function applyAction(a: ClientAction) {
    switch (a.type) {
      case "navigate":
        navigate({ to: a.to as "/" });
        break;
      case "prefill":
        setPrefill(a.field, a.value);
        break;
      case "update_card_limit":
        updateCardLimit(a.cardId, a.kind, a.value);
        toast.success(`Card limit updated to $${a.value.toLocaleString()}`);
        break;
      case "toggle_freeze":
        toggleFreeze(a.cardId);
        toast.success("Card status updated");
        break;
      case "transfer":
        transfer(a.fromAccountId, a.payeeId, a.amount, a.note);
        toast.success(`Sent $${a.amount.toLocaleString()}`);
        break;
      case "pay_bill":
        payBill(a.accountId, a.biller, a.amount);
        toast.success(`Paid $${a.amount.toLocaleString()} to ${a.biller}`);
        break;
    }
  }

  // Handle askAI() from anywhere in the app
  useEffect(() => {
    if (pendingUserMessage) {
      const msg = consumePending();
      if (msg) send(msg);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingUserMessage]);

  return (
    <>
      <button
        onClick={() => setAiOpen(!aiOpen)}
        className="fixed bottom-6 right-6 z-40 h-14 w-14 rounded-full grid place-items-center text-primary-foreground shadow-lg hover:scale-105 transition-transform"
        style={{ background: "var(--gradient-hero)", boxShadow: "var(--shadow-glow)" }}
        aria-label="Ask Aria"
      >
        {aiOpen ? <X className="h-6 w-6" /> : <Sparkles className="h-6 w-6" />}
      </button>

      {aiOpen && (
        <div
          className="fixed bottom-24 right-6 z-40 w-[380px] max-w-[calc(100vw-2rem)] h-[560px] max-h-[calc(100vh-8rem)] rounded-2xl border border-border bg-card flex flex-col overflow-hidden"
          style={{ boxShadow: "var(--shadow-glow)" }}
        >
          <div
            className="px-4 py-3 flex items-center gap-3 text-primary-foreground"
            style={{ background: "var(--gradient-hero)" }}
          >
            <div
              className="h-8 w-8 rounded-lg grid place-items-center"
              style={{ background: "var(--gradient-gold)" }}
            >
              <Sparkles className="h-4 w-4 text-accent-foreground" />
            </div>
            <div className="flex-1">
              <div className="text-sm font-semibold">Aria</div>
              <div className="text-[11px] opacity-80">Your AI banker · online</div>
            </div>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
                {m.role === "user" ? (
                  <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-primary text-primary-foreground px-3.5 py-2 text-sm">
                    {m.content}
                  </div>
                ) : (
                  <div className="max-w-[92%] text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                    {m.content}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="h-3 w-3 animate-spin" /> Aria is thinking…
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="p-3 border-t border-border flex items-end gap-2"
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
              rows={1}
              placeholder="Ask Aria anything…"
              className="flex-1 resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring max-h-32"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="h-9 w-9 rounded-lg grid place-items-center text-primary-foreground disabled:opacity-50"
              style={{ background: "var(--gradient-hero)" }}
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}