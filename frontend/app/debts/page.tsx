"use client";

import { useState } from "react";
import AppShell from "@/components/AppShell";
import { AddPanel, Card, Progress, field, fmtDate, inr, primaryBtn, useAuthGuard } from "@/components/ui";
import { api } from "@/lib/api";
import { useList } from "@/lib/useApi";
import type { Debt } from "@/lib/types";

export default function DebtsPage() {
    useAuthGuard();
    const { data: debts, loading, error, reload } = useList<Debt>("/api/debts");
    const [kind, setKind] = useState("debt");
    const [person, setPerson] = useState("");
    const [amount, setAmount] = useState("");
    const [paid, setPaid] = useState("");
    const [start, setStart] = useState(() => new Date().toLocaleDateString("en-CA"));
    const [due, setDue] = useState("");
    const [formError, setFormError] = useState("");

    const residual = (d: Debt) => d.amount - d.paid;
    const owe = debts.filter((d) => d.kind === "debt").reduce((s, d) => s + residual(d), 0);
    const owed = debts.filter((d) => d.kind === "credit").reduce((s, d) => s + residual(d), 0);

    async function add(e: React.FormEvent, close: () => void) {
        e.preventDefault();
        setFormError("");
        try {
            await api("/api/debts", {
                method: "POST",
                body: JSON.stringify({ kind, person, amount: Number(amount), paid: Number(paid || 0), start, due }),
            });
            setPerson("");
            setAmount("");
            setPaid("");
            setDue("");
            close();
            await reload();
        } catch {
            setFormError("Could not add this entry. Check the amounts and dates.");
        }
    }

    async function pay(d: Debt) {
        const v = window.prompt(`Payment amount (remaining ${inr(residual(d))})`);
        const x = Number(v);
        if (!v || !(x > 0)) return;
        await api(`/api/debts/${d.id}`, {
            method: "PUT",
            body: JSON.stringify({
                kind: d.kind, person: d.person, amount: d.amount,
                paid: Math.min(d.amount, d.paid + x), start: d.start, due: d.due,
            }),
        });
        await reload();
    }

    async function remove(d: Debt) {
        if (!window.confirm("Delete this entry?")) return;
        await api(`/api/debts/${d.id}`, { method: "DELETE" });
        await reload();
    }

    return (
        <AppShell title="Debts">
            {error && <p className="mb-4 rounded-lg border border-expense/30 bg-expense/10 p-3 text-sm text-expense">{error}</p>}

            <AddPanel label="Add debt or credit">
                {(close) => (
                    <form onSubmit={(e) => add(e, close)} className="grid gap-3 sm:grid-cols-2">
                        <select className={field} value={kind} onChange={(e) => setKind(e.target.value)}>
                            <option value="debt">I owe someone (debt)</option>
                            <option value="credit">Someone owes me (credit)</option>
                        </select>
                        <input className={field} placeholder="Person or lender" value={person}
                               onChange={(e) => setPerson(e.target.value)} required />
                        <input className={field} type="number" min="1" step="0.01" placeholder="Total amount"
                               value={amount} onChange={(e) => setAmount(e.target.value)} required />
                        <input className={field} type="number" min="0" step="0.01" placeholder="Already paid"
                               value={paid} onChange={(e) => setPaid(e.target.value)} />
                        <label className="text-xs text-muted">Start date
                            <input className={`${field} mt-1`} type="date" value={start}
                                   onChange={(e) => setStart(e.target.value)} required />
                        </label>
                        <label className="text-xs text-muted">Due date
                            <input className={`${field} mt-1`} type="date" value={due}
                                   onChange={(e) => setDue(e.target.value)} required />
                        </label>
                        {formError && <p className="text-sm text-expense sm:col-span-2">{formError}</p>}
                        <button className={`${primaryBtn} sm:col-span-2`}>Save</button>
                    </form>
                )}
            </AddPanel>

            <div className="grid gap-4 sm:grid-cols-3">
                <Card><p className="text-sm text-muted">You owe</p><p className="text-2xl font-bold tabular-nums text-expense">{inr(owe)}</p></Card>
                <Card><p className="text-sm text-muted">Owed to you</p><p className="text-2xl font-bold tabular-nums text-income">{inr(owed)}</p></Card>
                <Card><p className="text-sm text-muted">Net position</p><p className="text-2xl font-bold tabular-nums">{inr(owed - owe)}</p></Card>
            </div>

            <Card title="All debts and credits" className="mt-6">
                {!loading && debts.length === 0 && <p className="text-sm text-muted">Nothing recorded yet.</p>}
                <ul className="divide-y divide-line">
                    {debts.map((d) => {
                        const isDebt = d.kind === "debt";
                        const pct = d.amount > 0 ? (d.paid / d.amount) * 100 : 0;
                        return (
                            <li key={d.id} className="py-4">
                                <div className="flex justify-between gap-3">
                                    <p className="font-medium">{isDebt ? `You owe ${d.person}` : `${d.person} owes you`}</p>
                                    <p className="text-sm tabular-nums text-muted">{Math.round(pct)}% paid</p>
                                </div>
                                <p className="mb-2 text-xs text-muted">{fmtDate(d.start)} to {fmtDate(d.due)}</p>
                                <Progress value={pct} tone={isDebt ? "expense" : "income"} />
                                <div className="mt-2 flex justify-between text-sm tabular-nums">
                                    <span className="text-muted">{inr(d.paid)} of {inr(d.amount)}</span>
                                    <span className={isDebt ? "text-expense" : "text-income"}>{inr(residual(d))} remaining</span>
                                </div>
                                <div className="mt-1 flex gap-4 text-xs">
                                    {residual(d) > 0 && <button onClick={() => pay(d)} className="text-brand hover:underline">Record payment</button>}
                                    <button onClick={() => remove(d)} className="text-muted hover:text-expense">Delete</button>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </Card>
        </AppShell>
    );
}