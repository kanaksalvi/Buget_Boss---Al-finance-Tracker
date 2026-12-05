"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getToken } from "@/lib/api";

export const inr = (n: number) => `${n < 0 ? "-" : ""}₹${Math.abs(n).toLocaleString("en-IN")}`;

export function useAuthGuard() {
    const router = useRouter();
    useEffect(() => {
        if (!getToken()) router.push("/login");
    }, [router]);
}

export function Card({
                         title, action, className = "", children,
                     }: { title?: string; action?: React.ReactNode; className?: string; children: React.ReactNode }) {
    return (
        <section className={`rounded-2xl border border-line bg-surface p-5 ${className}`}>
            {(title || action) && (
                <div className="mb-3 flex items-center justify-between gap-2">
                    <h2 className="font-semibold">{title}</h2>
                    {action}
                </div>
            )}
            {children}
        </section>
    );
}

export function Progress({ value, tone = "brand" }: { value: number; tone?: "brand" | "income" | "expense" | "warn" }) {
    const pct = Math.max(0, Math.min(100, value));
    const bg = tone === "expense" ? "bg-expense" : tone === "income" ? "bg-income" : tone === "warn" ? "bg-amber-500" : "bg-brand";
    return (
        <div className="h-2 w-full rounded-full bg-line" role="progressbar"
             aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
            <div className={`h-2 rounded-full ${bg}`} style={{ width: `${pct}%` }} />
        </div>
    );
}

export function Ring({ value, size = 96 }: { value: number; size?: number }) {
    const pct = Math.max(0, Math.min(100, value));
    const c = 2 * Math.PI * 40;
    return (
        <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={`${Math.round(pct)} percent`}>
            <circle cx="50" cy="50" r="40" fill="none" strokeWidth="10" className="stroke-line" />
            <circle cx="50" cy="50" r="40" fill="none" strokeWidth="10" strokeLinecap="round"
                    className="stroke-brand" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)}
                    transform="rotate(-90 50 50)" />
            <text x="50" y="56" textAnchor="middle" fontSize="20" fontWeight="700" className="fill-ink">
                {Math.round(pct)}%
            </text>
        </svg>
    );
}

export const field =
    "w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm placeholder:text-muted";
export const primaryBtn =
    "rounded-lg bg-hero px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90";

export const fmtDate = (s: string) =>
    new Date(`${s}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export function AddPanel({
                             label, children,
                         }: { label: string; children: (close: () => void) => React.ReactNode }) {
    const [open, setOpen] = useState(false);
    return (
        <div className="mb-6">
            {!open ? (
                <button onClick={() => setOpen(true)} className={primaryBtn}>+ {label}</button>
            ) : (
                <Card title={label}
                      action={<button onClick={() => setOpen(false)} className="text-sm text-muted hover:text-ink">Cancel</button>}>
                    {children(() => setOpen(false))}
                </Card>
            )}
        </div>
    );
}