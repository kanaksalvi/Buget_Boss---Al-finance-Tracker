// Sample data until the matching backend endpoints exist.
// Each type below is the JSON shape the future endpoint should return:
//   /api/accounts, /api/budgets, /api/goals, /api/debts

export type Account = { id: number; name: string; type: string; balance: number };
export type Budget = {
    id: number; category: string; period: "weekly" | "monthly";
    limit: number; spent: number; start: string; end: string;
};
export type Goal = {
    id: number; name: string; account: string; target: number; saved: number;
    deadline: string; perMonth: number;
};
export type Debt = {
    id: number; kind: "debt" | "credit"; person: string;
    amount: number; paid: number; start: string; due: string;
};

export const accounts: Account[] = [
    { id: 1, name: "Wallet", type: "Cash", balance: 2450 },
    { id: 2, name: "Savings account", type: "Bank", balance: 184200 },
    { id: 3, name: "Salary account", type: "Bank", balance: 52800 },
];

export const budgets: Budget[] = [
    { id: 1, category: "Entertainment", period: "weekly", limit: 1500, spent: 480, start: "05 Oct", end: "11 Oct" },
    { id: 2, category: "Groceries", period: "weekly", limit: 2500, spent: 1900, start: "05 Oct", end: "11 Oct" },
    { id: 3, category: "Eating out", period: "monthly", limit: 4000, spent: 640, start: "01 Oct", end: "31 Oct" },
    { id: 4, category: "Fuel", period: "monthly", limit: 4800, spent: 4900, start: "01 Oct", end: "31 Oct" },
];

export const goals: Goal[] = [
    { id: 1, name: "New laptop", account: "Savings account", target: 80000, saved: 32000, deadline: "Mar 2027", perMonth: 8000 },
    { id: 2, name: "Goa trip", account: "Savings account", target: 40000, saved: 40000, deadline: "Dec 2026", perMonth: 0 },
    { id: 3, name: "Emergency fund", account: "All accounts", target: 300000, saved: 90000, deadline: "Oct 2027", perMonth: 17500 },
];

export const debts: Debt[] = [
    { id: 1, kind: "debt", person: "Asha", amount: 12000, paid: 3000, start: "26 Aug 2026", due: "14 Dec 2026" },
    { id: 2, kind: "credit", person: "Kabir", amount: 5000, paid: 0, start: "25 Sep 2026", due: "25 Oct 2026" },
    { id: 3, kind: "debt", person: "Education loan", amount: 480000, paid: 160000, start: "03 Oct 2025", due: "09 Oct 2028" },
];