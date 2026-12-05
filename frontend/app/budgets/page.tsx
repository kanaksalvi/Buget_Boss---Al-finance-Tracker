"use client";

import { useState } from "react";
import AppShell from "@/components/AppShell";
import { AddPanel, Card, Progress, field, fmtDate, inr, primaryBtn, useAuthGuard } from "@/components/ui";
import { api } from "@/lib/api";
import { useList } from "@/lib/useApi";
import type { Budget, Category } from "@/lib/types";

function Group({ title, items, onDelete }: { title: string; items: Budget[]; onDelete: (b: Budget) => void }) {
    const spent = items.reduce((s, b) => s + b.spent, 0);
    const limit = items.reduce((s, b) => s + b.limit, 0);
    return (
        <Card title={title} action={<span className="text-sm tabular-nums text-muted">{inr(spent)} / {inr(limit)}</span>}>
            {items.length === 0 && <p className="text-sm text-muted">Nothing here yet.</p>}
            <ul className="space-y-5">
                {items.map((b) => {
                    const pct = b.limit > 0 ? (b.spent / b.limit) * 100 : 0;
                    const over = b.spent > b.limit;
                    return (
                        <li key={b.id}>
                            <div className="flex justify-between">
                                <p className="font-medium">{b.category}</p>
                                <p className="text-sm tabular-nums">{Math.round(pct)}%</p>
                            </div>
                            <p className="mb-2 text-xs text-muted">{fmtDate(b.start)} to {fmtDate(b.end)}</p>
                            <Progress value={pct} tone={over ? "expense" : pct >= 80 ? "warn" : "brand"} />
                            <div className="mt-2 flex items-center justify-between text-sm tabular-nums">
                                <span className="text-muted">{inr(b.spent)} of {inr(b.limit)}</span>
                                <span className={over ? "text-expense" : "text-income"}>
                                    {over ? `${inr(b.spent - b.limit)} over` : `${inr(b.limit - b.spent)} left`}
                                </span>
                            </div>
                            <button onClick={() => onDelete(b)} className="mt-1 text-xs text-muted hover:text-expense">Delete</button>
                        </li>
                    );
                })}
            </ul>
        </Card>
    );
}

export default function BudgetsPage() {
    useAuthGuard();
    const { data: budgets, error, reload } = useList<Budget>("/api/budgets");
    const { data: categories } = useList<Category>("/api/categories");
    const [todayKey] = useState(() => new Date().toLocaleDateString("en-CA"));
    const [showPast, setShowPast] = useState(false);
    const [categoryId, setCategoryId] = useState("");
    const [period, setPeriod] = useState("monthly");
    const [limit, setLimit] = useState("");
    const [formError, setFormError] = useState("");

    const expenseCats = categories.filter((c) => c.type === "EXPENSE");
    const selectedCat = categoryId;
    const isActive = (b: Budget) => b.start <= todayKey && todayKey <= b.end;
    const visible = budgets.filter((b) => showPast || isActive(b));
    const pastCount = budgets.filter((b) => !isActive(b)).length;

    async function add(e: React.FormEvent, close: () => void) {
        e.preventDefault();
        setFormError("");
        try {
            await api("/api/budgets", {
                method: "POST",
                body: JSON.stringify({ categoryId: Number(selectedCat), period, limit: Number(limit) }),
            });
            setLimit("");
            close();
            await reload();
        } catch {
            setFormError("Could not add the budget. Check the category and amount.");
        }
    }

    async function remove(b: Budget) {
        if (!window.confirm(`Delete the ${b.category} budget?`)) return;
        await api(`/api/budgets/${b.id}`, { method: "DELETE" });
        await reload();
    }

    return (
        <AppShell title="Budgets">
            {error && <p className="mb-4 rounded-lg border border-expense/30 bg-expense/10 p-3 text-sm text-expense">{error}</p>}

            <AddPanel label="Add budget">
                {(close) => (
                    <form onSubmit={(e) => add(e, close)} className="grid gap-3 sm:grid-cols-3">
                        <select className={field} value={selectedCat} onChange={(e) => setCategoryId(e.target.value)} required>
                            <option value="">Select a category</option>
                            {expenseCats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                        <select className={field} value={period} onChange={(e) => setPeriod(e.target.value)}>
                            <option value="weekly">Weekly</option>
                            <option value="monthly">Monthly</option>
                        </select>
                        <input className={field} type="number" min="1" step="0.01" placeholder="Limit"
                               value={limit} onChange={(e) => setLimit(e.target.value)} required />
                        {formError && <p className="text-sm text-expense sm:col-span-3">{formError}</p>}
                        <button className={`${primaryBtn} sm:col-span-3`}>Save budget</button>
                    </form>
                )}
            </AddPanel>

            <div className="grid gap-6 lg:grid-cols-2">
                <Group title="Weekly budgets" items={visible.filter((b) => b.period === "weekly")} onDelete={remove} />
                <Group title="Monthly budgets" items={visible.filter((b) => b.period === "monthly")} onDelete={remove} />
            </div>

            {pastCount > 0 && (
                <button onClick={() => setShowPast(!showPast)} className="mt-4 text-sm text-muted underline hover:text-ink">
                    {showPast ? "Hide past budgets" : `Show ${pastCount} past budget${pastCount > 1 ? "s" : ""}`}
                </button>
            )}
        </AppShell>
    );
}