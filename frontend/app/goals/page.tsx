"use client";

import { useState } from "react";
import AppShell from "@/components/AppShell";
import { AddPanel, Card, Ring, field, fmtDate, inr, primaryBtn, useAuthGuard } from "@/components/ui";
import { api } from "@/lib/api";
import { useList } from "@/lib/useApi";
import type { Account, Goal } from "@/lib/types";

export default function GoalsPage() {
    useAuthGuard();
    const { data: goals, loading, error, reload } = useList<Goal>("/api/goals");
    const { data: accounts } = useList<Account>("/api/accounts");
    const [name, setName] = useState("");
    const [accountId, setAccountId] = useState("");
    const [target, setTarget] = useState("");
    const [saved, setSaved] = useState("");
    const [deadline, setDeadline] = useState("");
    const [formError, setFormError] = useState("");

    const remaining = goals.reduce((s, g) => s + Math.max(0, g.target - g.saved), 0);

    async function add(e: React.FormEvent, close: () => void) {
        e.preventDefault();
        setFormError("");
        try {
            await api("/api/goals", {
                method: "POST",
                body: JSON.stringify({
                    name,
                    accountId: accountId ? Number(accountId) : null,
                    target: Number(target),
                    saved: Number(saved || 0),
                    deadline,
                }),
            });
            setName("");
            setTarget("");
            setSaved("");
            setDeadline("");
            close();
            await reload();
        } catch {
            setFormError("Could not add the goal. Check the amounts and deadline.");
        }
    }

    async function remove(g: Goal) {
        if (!window.confirm(`Delete the goal "${g.name}"?`)) return;
        await api(`/api/goals/${g.id}`, { method: "DELETE" });
        await reload();
    }

    return (
        <AppShell title="Goals">
            {error && <p className="mb-4 rounded-lg border border-expense/30 bg-expense/10 p-3 text-sm text-expense">{error}</p>}

            <AddPanel label="Add goal">
                {(close) => (
                    <form onSubmit={(e) => add(e, close)} className="grid gap-3 sm:grid-cols-2">
                        <input className={field} placeholder="Goal name (e.g. New laptop)" value={name}
                               onChange={(e) => setName(e.target.value)} required />
                        <select className={field} value={accountId} onChange={(e) => setAccountId(e.target.value)}>
                            <option value="">All accounts</option>
                            {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                        </select>
                        <input className={field} type="number" min="1" step="0.01" placeholder="Target amount"
                               value={target} onChange={(e) => setTarget(e.target.value)} required />
                        <input className={field} type="number" min="0" step="0.01" placeholder="Saved so far"
                               value={saved} onChange={(e) => setSaved(e.target.value)} />
                        <input className={`${field} sm:col-span-2`} type="date" value={deadline}
                               onChange={(e) => setDeadline(e.target.value)} required />
                        {formError && <p className="text-sm text-expense sm:col-span-2">{formError}</p>}
                        <button className={`${primaryBtn} sm:col-span-2`}>Save goal</button>
                    </form>
                )}
            </AddPanel>

            <div className="grid gap-6 sm:grid-cols-2">
                {!loading && goals.length === 0 && (
                    <p className="text-sm text-muted">No goals yet. Add one to see your progress ring.</p>
                )}
                {goals.map((g) => {
                    const done = g.saved >= g.target;
                    return (
                        <Card key={g.id}>
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <p className="font-semibold">{g.name}</p>
                                    <p className="text-xs text-muted">{g.account}</p>
                                    <dl className="mt-4 space-y-2 text-sm">
                                        <div><dt className="text-muted">Target</dt><dd className="font-medium tabular-nums">{inr(g.target)}</dd></div>
                                        <div><dt className="text-muted">Deadline</dt><dd className="font-medium">{fmtDate(g.deadline)}</dd></div>
                                        <div>
                                            <dt className="text-muted">{done ? "Status" : "Save each month"}</dt>
                                            <dd className={`font-medium tabular-nums ${done ? "text-income" : ""}`}>
                                                {done ? "Goal reached" : inr(g.perMonth)}
                                            </dd>
                                        </div>
                                    </dl>
                                </div>
                                <div className="text-center">
                                    <Ring value={g.target > 0 ? (g.saved / g.target) * 100 : 0} />
                                    <p className="mt-2 text-sm font-semibold tabular-nums">{inr(g.saved)}</p>
                                    {!done && <p className="text-xs text-muted">{inr(g.target - g.saved)} to go</p>}
                                </div>
                            </div>
                            <button onClick={() => remove(g)} className="mt-3 text-xs text-muted hover:text-expense">Delete</button>
                        </Card>
                    );
                })}
            </div>

            {goals.length > 0 && (
                <Card className="mt-6">
                    <div className="flex justify-between">
                        <span className="text-muted">Remaining across all goals</span>
                        <span className="font-semibold tabular-nums">{inr(remaining)}</span>
                    </div>
                </Card>
            )}
        </AppShell>
    );
}