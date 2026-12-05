"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
    Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
    ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { api, getToken } from "@/lib/api";
import AppShell from "@/components/AppShell";
import { Card, Progress, inr } from "@/components/ui";
import { useList } from "@/lib/useApi";
import type { Account, Budget } from "@/lib/types";

type Transaction = {
    id: number;
    amount: number;
    description: string;
    transactionDate: string;
    categoryName?: string;
    category?: string;
    type: string;
};

const COLORS = ["#4f46e5", "#0ea5e9", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6", "#14b8a6"];
const GREEN = "#16a34a";
const RED = "#ef4444";
const axis = { fontSize: 12, fill: "var(--muted)" };
const tip = { background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 8 };
const k = (v: number) => (Math.abs(v) >= 1000 ? `${Math.round(v / 1000)}k` : `${v}`);
const ymd = (d: Date) => d.toLocaleDateString("en-CA");
const dayKey = (s: string) => s.slice(0, 10);
const catOf = (t: Transaction) => t.categoryName ?? t.category ?? "Other";

function monthStats(list: Transaction[], key: string) {
    let income = 0, expense = 0, count = 0;
    for (const t of list) {
        if (t.transactionDate.slice(0, 7) !== key) continue;
        count++;
        const a = Number(t.amount);
        if (t.type === "INCOME") income += a;
        else expense += a;
    }
    return { income, expense, count };
}

function MonthCard({ title, income, expense }: { title: string; income: number; expense: number }) {
    const total = income + expense;
    const data = total ? [{ name: "Income", value: income }, { name: "Expenses", value: expense }] : [{ name: "None", value: 1 }];
    const fills = total ? [GREEN, RED] : ["#9aa1c4"];
    const net = income - expense;
    return (
        <Card title={title}>
            <div className="flex items-center gap-5">
                <div className="h-24 w-24 shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie data={data} dataKey="value" innerRadius={30} outerRadius={46} stroke="none" paddingAngle={total ? 2 : 0}>
                                {data.map((_, i) => <Cell key={i} fill={fills[i]} />)}
                            </Pie>
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <dl className="flex-1 space-y-1 text-sm tabular-nums">
                    <div className="flex justify-between"><dt className="text-muted">Income</dt><dd className="font-medium text-income">{inr(income)}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted">Expenses</dt><dd className="font-medium text-expense">{inr(-expense)}</dd></div>
                    <div className="flex justify-between border-t border-line pt-1"><dt className="text-muted">Net</dt><dd className="font-semibold">{inr(net)}</dd></div>
                </dl>
            </div>
        </Card>
    );
}

export default function DashboardPage() {
    const router = useRouter();
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [error, setError] = useState("");
    const [today] = useState(() => new Date());
    const [offset, setOffset] = useState(0);
    const { data: accounts } = useList<Account>("/api/accounts");
    const { data: allBudgets } = useList<Budget>("/api/budgets");
    const todayKey = ymd(today);
    const budgets = allBudgets.filter((b) => b.start <= todayKey && todayKey <= b.end);

    useEffect(() => {
        if (!getToken()) {
            router.push("/login");
            return;
        }
        api<Transaction[]>("/api/transactions")
            .then(setTransactions)
            .catch(() => setError("Could not load your transactions. Check that the backend is running."));
    }, [router]);

    const { income, expense, byCategory } = useMemo(() => {
        let income = 0, expense = 0;
        const map = new Map<string, number>();
        for (const t of transactions) {
            const amt = Number(t.amount);
            if (t.type === "INCOME") income += amt;
            else {
                expense += amt;
                map.set(catOf(t), (map.get(catOf(t)) ?? 0) + amt);
            }
        }
        const byCategory = [...map.entries()].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
        return { income, expense, byCategory };
    }, [transactions]);

    const thisKey = ymd(today).slice(0, 7);
    const lastKey = ymd(new Date(today.getFullYear(), today.getMonth() - 1, 1)).slice(0, 7);
    const thisMonth = useMemo(() => monthStats(transactions, thisKey), [transactions, thisKey]);
    const lastMonth = useMemo(() => monthStats(transactions, lastKey), [transactions, lastKey]);

    const last7 = useMemo(() => {
        return Array.from({ length: 7 }, (_, i) => {
            const d = new Date(today);
            d.setDate(today.getDate() - (6 - i));
            const key = ymd(d);
            let inc = 0, exp = 0;
            for (const t of transactions) {
                if (dayKey(t.transactionDate) !== key) continue;
                if (t.type === "INCOME") inc += Number(t.amount);
                else exp += Number(t.amount);
            }
            return { day: d.toLocaleDateString("en-IN", { weekday: "short" }), Income: inc, Expenses: exp };
        });
    }, [transactions, today]);

    const trend = useMemo(() => {
        return Array.from({ length: 10 }, (_, i) => {
            const d = new Date(today);
            d.setDate(today.getDate() - 7 * (9 - i));
            const key = ymd(d);
            let bal = 0;
            for (const t of transactions) {
                if (dayKey(t.transactionDate) > key) continue;
                bal += t.type === "INCOME" ? Number(t.amount) : -Number(t.amount);
            }
            return { label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }), Balance: bal };
        });
    }, [transactions, today]);

    const flowDate = new Date(today.getFullYear(), today.getMonth() + offset, 1);
    const flow = monthStats(transactions, ymd(flowDate).slice(0, 7));
    const flowDays = offset === 0 ? today.getDate() : new Date(flowDate.getFullYear(), flowDate.getMonth() + 1, 0).getDate();

    const balance = income - expense;
    const accountsTotal = accounts.reduce((s, a) => s + a.balance, 0);

    return (
        <AppShell title="Overview">
            {error && <p className="mb-4 rounded-lg border border-expense/30 bg-expense/10 p-3 text-sm text-expense">{error}</p>}

            <section className="rounded-2xl bg-hero p-6 text-white sm:p-8">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-sm text-white/70">Balance</p>
                        <p className="mt-1 text-4xl font-bold tabular-nums tracking-tight sm:text-5xl">{inr(balance)}</p>
                    </div>
                    <div className="flex gap-8">
                        <div><p className="text-sm text-white/70">Income</p><p className="text-xl font-semibold tabular-nums">{inr(income)}</p></div>
                        <div><p className="text-sm text-white/70">Expenses</p><p className="text-xl font-semibold tabular-nums">{inr(expense)}</p></div>
                    </div>
                </div>
            </section>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
                <MonthCard title="This month" income={thisMonth.income} expense={thisMonth.expense} />
                <MonthCard title="Last month" income={lastMonth.income} expense={lastMonth.expense} />
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
                <div className="space-y-6">
                    <Card title="Accounts">
                        <ul className="divide-y divide-line">
                            {accounts.length === 0 && <li className="py-2.5 text-sm text-muted">No accounts yet. Add one on the Accounts page.</li>}
                            {accounts.map((a) => (
                                <li key={a.id} className="flex items-center justify-between py-2.5 text-sm">
                                    <span>{a.name}<span className="ml-2 text-xs text-muted">{a.type}</span></span>
                                    <span className="font-medium tabular-nums">{inr(a.balance)}</span>
                                </li>
                            ))}
                            <li className="flex justify-between pt-2.5 text-sm font-semibold">
                                <span>Total</span><span className="tabular-nums">{inr(accountsTotal)}</span>
                            </li>
                        </ul>
                    </Card>

                    <Card title="Last 7 days">
                        <div className="h-56">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={last7}>
                                    <CartesianGrid stroke="var(--line)" vertical={false} />
                                    <XAxis dataKey="day" tick={axis} axisLine={false} tickLine={false} />
                                    <YAxis tick={axis} axisLine={false} tickLine={false} width={40} tickFormatter={k} />
                                    <Tooltip formatter={(v) => inr(Number(v))} contentStyle={tip} cursor={{ fill: "var(--brand-soft)" }} />
                                    <Bar dataKey="Income" fill={GREEN} radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="Expenses" fill={RED} radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    <Card title="Recent transactions">
                        <ul className="divide-y divide-line">
                            {transactions.slice(0, 6).map((t) => (
                                <li key={t.id} className="flex items-center justify-between gap-3 py-3">
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium">{t.description}</p>
                                        <p className="text-xs text-muted">
                                            {catOf(t)} · {new Date(t.transactionDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                                        </p>
                                    </div>
                                    <span className={`text-sm font-semibold tabular-nums ${t.type === "INCOME" ? "text-income" : "text-expense"}`}>
                                        {t.type === "INCOME" ? "+" : "-"}{inr(Number(t.amount))}
                                    </span>
                                </li>
                            ))}
                            {transactions.length === 0 && <li className="py-3 text-sm text-muted">No transactions yet.</li>}
                        </ul>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card title="Balance, last 10 weeks">
                        <div className="h-56">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={trend}>
                                    <defs>
                                        <linearGradient id="bal" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="#4f46e5" stopOpacity={0.3} />
                                            <stop offset="100%" stopColor="#4f46e5" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid stroke="var(--line)" vertical={false} />
                                    <XAxis dataKey="label" tick={axis} axisLine={false} tickLine={false} />
                                    <YAxis tick={axis} axisLine={false} tickLine={false} width={44} tickFormatter={k} />
                                    <Tooltip formatter={(v) => inr(Number(v))} contentStyle={tip} />
                                    <Area type="monotone" dataKey="Balance" stroke="#4f46e5" strokeWidth={2} fill="url(#bal)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    <Card title="Spending by category">
                        {byCategory.length === 0 ? (
                            <p className="text-sm text-muted">No expenses yet. Add a transaction and your spending breakdown shows up here.</p>
                        ) : (
                            <div className="flex flex-col items-center gap-4 sm:flex-row">
                                <div className="h-44 w-44 shrink-0">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie data={byCategory} dataKey="value" nameKey="name" innerRadius={46} outerRadius={80} paddingAngle={2} stroke="none">
                                                {byCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                            </Pie>
                                            <Tooltip formatter={(v) => inr(Number(v))} contentStyle={tip} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <ul className="w-full space-y-2 text-sm">
                                    {byCategory.map((c, i) => (
                                        <li key={c.name} className="flex items-center gap-2">
                                            <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                                            <span className="flex-1 truncate">{c.name}</span>
                                            <span className="tabular-nums text-muted">{inr(c.value)}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </Card>

                    <Card title="Budgets">
                        <ul className="space-y-4">
                            {budgets.length === 0 && <li className="text-sm text-muted">No active budgets.</li>}
                            {budgets.slice(0, 3).map((b) => {
                                const pct = b.limit > 0 ? (b.spent / b.limit) * 100 : 0;
                                return (
                                    <li key={b.id}>
                                        <div className="mb-1.5 flex justify-between text-sm">
                                            <span className="font-medium">{b.category}</span>
                                            <span className="tabular-nums text-muted">{inr(b.spent)} / {inr(b.limit)}</span>
                                        </div>
                                        <Progress value={pct} tone={pct >= 100 ? "expense" : pct >= 80 ? "warn" : "brand"} />
                                    </li>
                                );
                            })}
                        </ul>
                    </Card>

                    <Card title="Cash flow"
                          action={
                              <div className="flex items-center gap-1 text-sm">
                                  <button aria-label="Previous month" onClick={() => setOffset(offset - 1)} className="rounded p-1 text-muted hover:bg-brand-soft">‹</button>
                                  <span className="w-32 text-center font-medium">{flowDate.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</span>
                                  <button aria-label="Next month" disabled={offset === 0} onClick={() => setOffset(offset + 1)} className="rounded p-1 text-muted hover:bg-brand-soft disabled:opacity-30">›</button>
                              </div>
                          }>
                        <table className="w-full text-sm tabular-nums">
                            <thead>
                            <tr className="text-left text-muted">
                                <th className="pb-2 font-medium"></th>
                                <th className="pb-2 text-right font-medium">Income</th>
                                <th className="pb-2 text-right font-medium">Expenses</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-line">
                            <tr><td className="py-2">Total</td><td className="py-2 text-right text-income">{inr(flow.income)}</td><td className="py-2 text-right text-expense">{inr(-flow.expense)}</td></tr>
                            <tr><td className="py-2">Transactions</td><td colSpan={2} className="py-2 text-right">{flow.count}</td></tr>
                            <tr><td className="py-2">Average per day</td><td className="py-2 text-right">{inr(Math.round(flow.income / flowDays))}</td><td className="py-2 text-right">{inr(-Math.round(flow.expense / flowDays))}</td></tr>
                            </tbody>
                        </table>
                    </Card>
                </div>
            </div>
        </AppShell>
    );
}
