// Shapes returned by the Spring Boot API. Dates are ISO strings (YYYY-MM-DD).
export type Category = { id: number; name: string; type: string };
export type Account = { id: number; name: string; type: string; balance: number };
export type Budget = {
    id: number; category: string; period: string; limit: number;
    spent: number; start: string; end: string;
};
export type Goal = {
    id: number; name: string; account: string; target: number; saved: number;
    deadline: string; perMonth: number;
};
export type Debt = {
    id: number; kind: "debt" | "credit"; person: string; amount: number;
    paid: number; start: string; due: string;
};