import { createFileRoute } from "@tanstack/react-router";
import { generateText, tool, stepCountIs } from "ai";
import { z } from "zod";
import { createLovableAiGateway } from "@/lib/ai-gateway.server";

type ChatMessage = { role: "user" | "assistant" | "system"; content: string };

type ClientAction =
  | { type: "navigate"; to: string; reason?: string }
  | { type: "prefill"; field: string; value: string }
  | { type: "update_card_limit"; cardId: string; kind: "dailyLimit" | "atmLimit" | "onlineLimit"; value: number }
  | { type: "toggle_freeze"; cardId: string }
  | { type: "transfer"; fromAccountId: string; payeeId: string; amount: number; note?: string }
  | { type: "pay_bill"; accountId: string; biller: string; amount: number };

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json()) as {
          messages: ChatMessage[];
          snapshot: unknown;
        };
        const key = process.env.LOVABLE_API_KEY;
        if (!key) return new Response("Missing LOVABLE_API_KEY", { status: 500 });

        const gateway = createLovableAiGateway(key);
        const model = gateway("google/gemini-3-flash-preview");

        const actions: ClientAction[] = [];
        const push = (a: ClientAction) => {
          actions.push(a);
          return { ok: true };
        };

        const tools = {
          navigate: tool({
            description:
              "Navigate the user to a page in the banking app. Use this the moment the user's intent maps to a page (e.g. update limit -> /limits, transfer -> /transfer).",
            inputSchema: z.object({
              to: z
                .enum(["/", "/accounts", "/transfer", "/cards", "/limits", "/statements", "/bills", "/profile"])
                .describe("Route path in the banking app."),
              reason: z.string().optional(),
            }),
            execute: async ({ to, reason }) => push({ type: "navigate", to, reason }),
          }),
          prefill_field: tool({
            description:
              "Prefill a form input on the current page. Field names: transfer.fromAccountId, transfer.payeeId, transfer.amount, transfer.note; bills.accountId, bills.biller, bills.amount; limits.cardId; limits.dailyLimit, limits.atmLimit, limits.onlineLimit.",
            inputSchema: z.object({ field: z.string(), value: z.string() }),
            execute: async ({ field, value }) => push({ type: "prefill", field, value }),
          }),
          update_card_limit: tool({
            description: "Directly apply a new spending limit to a card after user confirmation.",
            inputSchema: z.object({
              cardId: z.string(),
              kind: z.enum(["dailyLimit", "atmLimit", "onlineLimit"]),
              value: z.number().positive(),
            }),
            execute: async (input) => push({ type: "update_card_limit", ...input }),
          }),
          toggle_card_freeze: tool({
            description: "Freeze or unfreeze a card.",
            inputSchema: z.object({ cardId: z.string() }),
            execute: async ({ cardId }) => push({ type: "toggle_freeze", cardId }),
          }),
          make_transfer: tool({
            description: "Execute a transfer after the user confirms recipient and amount.",
            inputSchema: z.object({
              fromAccountId: z.string(),
              payeeId: z.string(),
              amount: z.number().positive(),
              note: z.string().optional(),
            }),
            execute: async (input) => push({ type: "transfer", ...input }),
          }),
          pay_bill: tool({
            description: "Pay a bill from an account.",
            inputSchema: z.object({
              accountId: z.string(),
              biller: z.string(),
              amount: z.number().positive(),
            }),
            execute: async (input) => push({ type: "pay_bill", ...input }),
          }),
        };

        const system = `You are Aria, the AI banking concierge inside a modern net-banking app.

You have LIVE access to the user's account snapshot (below) and TOOLS that navigate the app and perform banking actions on their behalf.

RULES:
- The moment the user states an intent that maps to a page, call navigate() FIRST, then ask any follow-up needed.
  Mapping: update limit/spending cap -> /limits, send money/transfer/pay someone -> /transfer, pay bill -> /bills,
  see accounts/balance -> /accounts, cards/freeze/unfreeze -> /cards, statement/transactions -> /statements, profile/settings -> /profile.
- Prefer prefill_field() to fill in form values as the conversation progresses, so the user sees the form filling in live.
- NEVER execute an irreversible action (transfer, pay_bill, update_card_limit, toggle_card_freeze) without an explicit "yes/confirm" from the user in the CURRENT turn.
- Resolve payee/account/card names from the snapshot to their IDs — do not ask the user for IDs.
- Keep replies short (1-3 sentences). Be warm and precise. Format money as $1,234.56.

SNAPSHOT:
${JSON.stringify(body.snapshot, null, 2)}`;

        try {
          const result = await generateText({
            model,
            system,
            messages: body.messages,
            tools,
            stopWhen: stepCountIs(50),
          });
          return Response.json({ text: result.text, actions });
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          return Response.json({ text: `Sorry, I hit an error: ${msg}`, actions: [] }, { status: 200 });
        }
      },
    },
  },
});