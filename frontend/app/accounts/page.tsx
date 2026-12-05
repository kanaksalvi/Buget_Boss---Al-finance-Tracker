"use client";

import { useState } from "react";
import AppShell from "@/components/AppShell";
import { AddPanel, Card, field, inr, primaryBtn, useAuthGuard } from "@/components/ui";
import { api } from "@/lib/api";
import { useList } from "@/lib/useApi";
import type { Account } from "@/lib/types";

export default function AccountsPage() {
    useAuthGuard();
    const { data: accounts, loading, error, reload } = useList<Account>("/api/accounts");
    const [name, setName] = useState("");
    const [type, setType] = useState("Bank");
    const [opening, setOpening] = useState("");
    const [formError, setFormError] = useState("");

    const total = accounts.reduce((s, a) => s + a.balance, 0);

    async function add(e: React.FormEvent, close: () => void) {
        e.preventDefault();
        setFormError("");
        try {
            await api("/api/accounts", {
                method: "POST",
                body: JSON.stringify({ name, type, openingBalance: Number(opening || 0) }),
            });
            setName("");
            setOpening("");
            close();
            await reload();
        } catch {
            setFormError("Could not add the account.");
        }
    }

    async function remove(a: Account) {
        if (!window.confirm(`Delete "${a.name}"? Its transactions are kept but unlinked from the account.`)) return;
        await api(`/api/accounts/${a.id}`, { method: "DELETE" });
        await reload();
    }

    return (
        <AppShell title="Accounts">
            {error && <p className="mb-4 rounded-lg border border-expense/30 bg-expense/10 p-3 text-sm text-expense">{error}</p>}

            <AddPanel label="Add account">
                {(close) => (
                    <form onSubmit={(e) => add(e, close)} className="grid gap-3 sm:grid-cols-3">
                        <input className={field} placeholder="Name (e.g. Wallet)" value={name}
                               onChange={(e) => setName(e.target.value)} required />
                        <select className={field} value={type} onChange={(e) => setType(e.target.value)}>
                            <option>Cash</option>
                            <option>Bank</option>
                            <option>Savings</option>
                            <option>Other</option>
                        </select>
                        <input className={field} type="number" step="0.01" placeholder="Opening balance"
                               value={opening} onChange={(e) => setOpening(e.target.value)} />
                        {formError && <p className="text-sm text-expense sm:col-span-3">{formError}</p>}
                        <button className={`${primaryBtn} sm:col-span-3`}>Save account</button>
                    </form>
                )}
            </AddPanel>

            <Card>
                <div className="flex items-baseline justify-between">
                    <span className="text-muted">Total balance</span>
                    <span className="text-3xl font-bold tabular-nums">{inr(total)}</span>
                </div>
            </Card>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {!loading && accounts.length === 0 && (
                    <p className="text-sm text-muted">No accounts yet. Add your wallet or bank account to start tracking balances.</p>
                )}
                {accounts.map((a) => (
                    <Card key={a.id}>
                        <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft font-semibold text-brand">
                                {a.name[0]}
                            </span>
                            <div className="flex-1">
                                <p className="font-semibold">{a.name}</p>
                                <p className="text-xs text-muted">{a.type}</p>
                            </div>
                            <div className="text-right">
                                <p className={`text-lg font-semibold tabular-nums ${a.balance < 0 ? "text-expense" : "text-ink"}`}>{inr(a.balance)}</p>
                                <button onClick={() => remove(a)} className="text-xs text-muted hover:text-expense">Delete</button>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>
        </AppShell>
    );
}