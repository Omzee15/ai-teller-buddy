import { create } from "zustand";

export type Account = {
  id: string;
  name: string;
  type: "Checking" | "Savings" | "Credit";
  number: string;
  balance: number;
  currency: string;
};

export type Card = {
  id: string;
  name: string;
  last4: string;
  network: "Visa" | "Mastercard";
  type: "Debit" | "Credit";
  frozen: boolean;
  dailyLimit: number;
  atmLimit: number;
  onlineLimit: number;
};

export type Transaction = {
  id: string;
  date: string;
  merchant: string;
  category: string;
  amount: number;
  accountId: string;
};

export type Payee = { id: string; name: string; account: string; bank: string };

type BankState = {
  accounts: Account[];
  cards: Card[];
  transactions: Transaction[];
  payees: Payee[];
  updateCardLimit: (
    cardId: string,
    kind: "dailyLimit" | "atmLimit" | "onlineLimit",
    value: number,
  ) => void;
  toggleFreeze: (cardId: string) => void;
  transfer: (fromId: string, payeeId: string, amount: number, note?: string) => void;
  payBill: (accountId: string, biller: string, amount: number) => void;

  // Form prefills driven by AI
  prefill: Record<string, string>;
  setPrefill: (field: string, value: string) => void;
  clearPrefill: () => void;

  // AI assistant open state
  aiOpen: boolean;
  setAiOpen: (v: boolean) => void;
  pendingUserMessage: string | null;
  askAI: (msg: string) => void;
  consumePending: () => string | null;
};

const initialAccounts: Account[] = [
  { id: "acc_1", name: "Everyday Checking", type: "Checking", number: "****1029", balance: 12480.55, currency: "USD" },
  { id: "acc_2", name: "High-Yield Savings", type: "Savings", number: "****7742", balance: 58230.12, currency: "USD" },
  { id: "acc_3", name: "Sapphire Credit", type: "Credit", number: "****3311", balance: -1245.9, currency: "USD" },
];

const initialCards: Card[] = [
  { id: "card_1", name: "Everyday Debit", last4: "4021", network: "Visa", type: "Debit", frozen: false, dailyLimit: 2000, atmLimit: 500, onlineLimit: 1500 },
  { id: "card_2", name: "Sapphire Credit", last4: "3311", network: "Mastercard", type: "Credit", frozen: false, dailyLimit: 5000, atmLimit: 1000, onlineLimit: 3000 },
];

const initialPayees: Payee[] = [
  { id: "p_1", name: "Alex Rivera", account: "****8821", bank: "Chase" },
  { id: "p_2", name: "Maya Chen", account: "****5540", bank: "Wells Fargo" },
  { id: "p_3", name: "Rent — Skyline Apts", account: "****0012", bank: "BoA" },
];

const initialTx: Transaction[] = [
  { id: "t1", date: "2026-07-03", merchant: "Whole Foods", category: "Groceries", amount: -128.42, accountId: "acc_1" },
  { id: "t2", date: "2026-07-02", merchant: "Payroll — Acme Inc", category: "Income", amount: 5420.0, accountId: "acc_1" },
  { id: "t3", date: "2026-07-01", merchant: "Uber", category: "Transport", amount: -22.5, accountId: "acc_1" },
  { id: "t4", date: "2026-06-30", merchant: "Netflix", category: "Subscriptions", amount: -15.99, accountId: "acc_3" },
  { id: "t5", date: "2026-06-29", merchant: "Amazon", category: "Shopping", amount: -84.12, accountId: "acc_3" },
  { id: "t6", date: "2026-06-28", merchant: "Interest Earned", category: "Income", amount: 42.11, accountId: "acc_2" },
  { id: "t7", date: "2026-06-27", merchant: "Shell", category: "Fuel", amount: -58.2, accountId: "acc_1" },
  { id: "t8", date: "2026-06-25", merchant: "Blue Bottle Coffee", category: "Dining", amount: -6.75, accountId: "acc_1" },
];

export const useBank = create<BankState>((set, get) => ({
  accounts: initialAccounts,
  cards: initialCards,
  transactions: initialTx,
  payees: initialPayees,
  updateCardLimit: (cardId, kind, value) =>
    set((s) => ({
      cards: s.cards.map((c) => (c.id === cardId ? { ...c, [kind]: value } : c)),
    })),
  toggleFreeze: (cardId) =>
    set((s) => ({ cards: s.cards.map((c) => (c.id === cardId ? { ...c, frozen: !c.frozen } : c)) })),
  transfer: (fromId, payeeId, amount, note) =>
    set((s) => {
      const payee = s.payees.find((p) => p.id === payeeId);
      return {
        accounts: s.accounts.map((a) => (a.id === fromId ? { ...a, balance: a.balance - amount } : a)),
        transactions: [
          {
            id: `t_${Date.now()}`,
            date: new Date().toISOString().slice(0, 10),
            merchant: `Transfer to ${payee?.name ?? "payee"}${note ? ` — ${note}` : ""}`,
            category: "Transfer",
            amount: -Math.abs(amount),
            accountId: fromId,
          },
          ...s.transactions,
        ],
      };
    }),
  payBill: (accountId, biller, amount) =>
    set((s) => ({
      accounts: s.accounts.map((a) => (a.id === accountId ? { ...a, balance: a.balance - amount } : a)),
      transactions: [
        {
          id: `t_${Date.now()}`,
          date: new Date().toISOString().slice(0, 10),
          merchant: `Bill Payment — ${biller}`,
          category: "Bills",
          amount: -Math.abs(amount),
          accountId,
        },
        ...s.transactions,
      ],
    })),

  prefill: {},
  setPrefill: (field, value) => set((s) => ({ prefill: { ...s.prefill, [field]: value } })),
  clearPrefill: () => set({ prefill: {} }),

  aiOpen: false,
  setAiOpen: (v) => set({ aiOpen: v }),
  pendingUserMessage: null,
  askAI: (msg) => set({ aiOpen: true, pendingUserMessage: msg }),
  consumePending: () => {
    const m = get().pendingUserMessage;
    set({ pendingUserMessage: null });
    return m;
  },
}));

export function bankSnapshot() {
  const s = useBank.getState();
  return {
    accounts: s.accounts.map((a) => ({ id: a.id, name: a.name, type: a.type, number: a.number, balance: a.balance })),
    cards: s.cards.map((c) => ({
      id: c.id,
      name: c.name,
      last4: c.last4,
      type: c.type,
      frozen: c.frozen,
      dailyLimit: c.dailyLimit,
      atmLimit: c.atmLimit,
      onlineLimit: c.onlineLimit,
    })),
    payees: s.payees,
    recentTransactions: s.transactions.slice(0, 8),
  };
}