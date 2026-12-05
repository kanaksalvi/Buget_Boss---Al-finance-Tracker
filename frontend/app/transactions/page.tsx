"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, getToken } from "@/lib/api";
import AppShell from "@/components/AppShell";
import { Card, inr } from "@/components/ui";

type Category = { id: number; name: string; type: string };
type Account = { id: number; name: string };
type Transaction = {
    id: number;
    amount: number;
    description: string;
    transactionDate: string;
    categoryName?: string;
    category?: string;
    type: string;
};

// local date (toISOString would give yesterday's date early in the morning in India)
const today = () => new Date().toLocaleDateString("en-CA");

export default function TransactionsPage() {
    const router = useRouter();
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [type, setType] = useState("EXPENSE");
    const [amount, setAmount] = useState("");
    const [description, setDescription] = useState("");
    const [date, setDate] = useState(today());
    const [categoryId, setCategoryId] = useState("");
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [accountId, setAccountId] = useState("");
    const [error, setError] = useState("");
    const [month, setMonth] = useState(() => today().slice(0, 7));
    const [search, setSearch] = useState("");

    async function load() {
        const [t, c, a] = await Promise.all([
            api<Transaction[]>("/api/transactions"),
            api<Category[]>("/api/categories"),
            api<Account[]>("/api/accounts").catch(() => [] as Account[]),
        ]);
        setTransactions(t);
        setCategories(c);
        setAccounts(a);
    }

    useEffect(() => {
        if (!getToken()) {
            router.push("/login");
            return;
        }
        load().catch(() => setError("Could not load data"));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const filtered = categories.filter((c) => c.type === type);

    useEffect(() => {
        setCategoryId(filtered[0] ? String(filtered[0].id) : "");
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [type, categories]);

    async function add(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        try {
            await api("/api/transactions", {
                method: "POST",
                body: JSON.stringify({
                    amount: Number(amount),
                    description,
                    transactionDate: date,
                    categoryId: Number(categoryId),
                    accountId: accountId ? Number(accountId) : null,
                    type,
                }),
            });
            setAmount("");
            setDescription("");
            await load();
        } catch {
            setError("Could not add the transaction. Check the amount and category.");
        }
    }

    async function remove(id: number) {
        if (!window.confirm("Delete this transaction?")) return;
        await api(`/api/transactions/${id}`, { method: "DELETE" });
        await load();
    }

    function shiftMonth(delta: number) {
        const [y, m] = month.split("-").map(Number);
        setMonth(new Date(y, m - 1 + delta, 1).toLocaleDateString("en-CA").slice(0, 7));
    }

    const [y, m] = month.split("-").map(Number);
    const monthLabel = new Date(y, m - 1, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
    const visible = transactions.filter(
        (t) =>
            t.transactionDate.slice(0, 7) === month &&
            `${t.description} ${t.categoryName ?? t.category ?? ""}`.toLowerCase().includes(search.toLowerCase())
    );
    const net = visible.reduce((s, t) => s + (t.type === "INCOME" ? Number(t.amount) : -Number(t.amount)), 0);

    const field = "w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm placeholder:text-muted";
    const seg = (active: boolean) =>
        `flex-1 rounded-lg px-3 py-2 text-sm font-medium ${active ? "bg-hero text-white" : "bg-brand-soft text-muted hover:text-ink"}`;

    return (
        <AppShell title="Transactions">
            <div className="grid gap-6 lg:grid-cols-5">
                <Card title="Add a transaction" className="lg:col-span-2 lg:self-start">
                    <form onSubmit={add} className="space-y-3">
                        <div className="flex gap-2">
                            <button type="button" className={seg(type === "EXPENSE")} onClick={() => setType("EXPENSE")}>Expense</button>
                            <button type="button" className={seg(type === "INCOME")} onClick={() => setType("INCOME")}>Income</button>
                        </div>
                        <select className={field} value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
                            {filtered.map((c) => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                        <select className={field} value={accountId} onChange={(e) => setAccountId(e.target.value)}>
                            <option value="">No account</option>
                            {accounts.map((a) => (
                                <option key={a.id} value={a.id}>{a.name}</option>
                            ))}
                        </select>
                        <div className="grid grid-cols-2 gap-3">
                            <input className={field} type="number" min="0" step="0.01" placeholder="Amount"
                                   value={amount} onChange={(e) => setAmount(e.target.value)} required />
                            <input className={field} type="date" value={date}
                                   onChange={(e) => setDate(e.target.value)} required />
                        </div>
                        <input className={field} placeholder="Description"
                               value={description} onChange={(e) => setDescription(e.target.value)} required />
                        {error && <p className="text-sm text-expense">{error}</p>}
                        <button className="w-full rounded-lg bg-hero py-2.5 text-sm font-semibold text-white hover:opacity-90">
                            Add transaction
                        </button>
                    </form>
                </Card>

                <Card className="lg:col-span-3">
                    <div className="mb-4 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-1">
                            <button aria-label="Previous month" onClick={() => shiftMonth(-1)} className="rounded p-1.5 text-muted hover:bg-brand-soft">‹</button>
                            <span className="w-36 text-center font-semibold">{monthLabel}</span>
                            <button aria-label="Next month" onClick={() => shiftMonth(1)} className="rounded p-1.5 text-muted hover:bg-brand-soft">›</button>
                        </div>
                        <p className="text-sm text-muted">
                            {visible.length} transactions · <span className={`font-semibold tabular-nums ${net < 0 ? "text-expense" : "text-income"}`}>{inr(net)}</span>
                        </p>
                    </div>

                    <input className={`${field} mb-2`} placeholder="Search description or category"
                           value={search} onChange={(e) => setSearch(e.target.value)} />

                    <ul className="divide-y divide-line">
                        {visible.length === 0 && (
                            <li className="py-6 text-sm text-muted">No transactions for {monthLabel}. Add one, or switch months.</li>
                        )}
                        {visible.map((t) => (
                            <li key={t.id} className="flex items-center justify-between gap-3 py-3">
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-medium">{t.description}</p>
                                    <p className="text-xs text-muted">
                                        {t.categoryName ?? t.category ?? "Other"} · {new Date(t.transactionDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                                    </p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className={`text-sm font-semibold tabular-nums ${t.type === "INCOME" ? "text-income" : "text-expense"}`}>
                                        {t.type === "INCOME" ? "+" : "-"}{inr(Number(t.amount))}
                                    </span>
                                    <button onClick={() => remove(t.id)} className="text-xs text-muted hover:text-expense">Delete</button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </Card>
            </div>
        </AppShell>
    );
}