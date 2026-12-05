"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearToken } from "@/lib/api";
import Logo from "@/components/Logo";

function Icon({ d, className = "h-5 w-5" }: { d: string; className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
             strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
            <path d={d} />
        </svg>
    );
}

const ICONS = {
    overview: "M4 13h6V4H4v9zm0 7h6v-5H4v5zm10 0h6v-9h-6v9zm0-16v5h6V4h-6z",
    transactions: "M4 6h16M4 12h16M4 18h10",
    accounts: "M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18",
    budgets: "M12 3a9 9 0 109 9h-9V3z",
    goals: "M12 21a9 9 0 100-18 9 9 0 000 18zm0-5a4 4 0 100-8 4 4 0 000 8z",
    debts: "M12 8v4l3 2M12 21a9 9 0 100-18 9 9 0 000 18z",
    menu: "M4 6h16M4 12h16M4 18h16",
    moon: "M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z",
    sun: "M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4M12 8a4 4 0 100 8 4 4 0 000-8z",
    logout: "M15 17l5-5-5-5M20 12H9M12 21H5a2 2 0 01-2-2V5a2 2 0 012-2h7",
};

const LINKS = [
    { href: "/dashboard", label: "Overview", icon: ICONS.overview },
    { href: "/transactions", label: "Transactions", icon: ICONS.transactions },
    { href: "/accounts", label: "Accounts", icon: ICONS.accounts },
    { href: "/budgets", label: "Budgets", icon: ICONS.budgets },
    { href: "/debts", label: "Debts", icon: ICONS.debts },
    { href: "/goals", label: "Goals", icon: ICONS.goals },
];

export default function AppShell({ title, children }: { title: string; children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const [open, setOpen] = useState(false);

    function toggleTheme() {
        const isDark = document.documentElement.classList.toggle("dark");
        try {
            localStorage.setItem("theme", isDark ? "dark" : "light");
        } catch {}
    }

    function logout() {
        clearToken();
        router.push("/login");
    }

    const row = "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium";

    return (
        <div className="min-h-screen">
            {open && (
                <button aria-label="Close menu" onClick={() => setOpen(false)}
                        className="fixed inset-0 z-30 bg-black/40 lg:hidden" />
            )}

            <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-line bg-surface p-4 transition-transform lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
                <div className="mb-6 px-2 pt-1"><Logo /></div>

                <nav className="flex-1 space-y-1">
                    {LINKS.map((l) => {
                        const active = pathname.startsWith(l.href);
                        return (
                            <Link key={l.href} href={l.href} onClick={() => setOpen(false)}
                                  className={`${row} ${active ? "bg-brand-soft text-brand" : "text-muted hover:bg-brand-soft hover:text-ink"}`}>
                                <Icon d={l.icon} />
                                {l.label}
                            </Link>
                        );
                    })}
                </nav>

                <button onClick={logout} className={`${row} text-muted hover:bg-brand-soft hover:text-ink`}>
                    <Icon d={ICONS.logout} />
                    Log out
                </button>
            </aside>

            <div className="lg:pl-64">
                <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-page/90 px-4 backdrop-blur sm:px-8">
                    <button aria-label="Open menu" onClick={() => setOpen(true)}
                            className="rounded-lg p-2 text-muted hover:bg-brand-soft lg:hidden">
                        <Icon d={ICONS.menu} />
                    </button>
                    <h1 className="flex-1 text-xl font-bold tracking-tight">{title}</h1>
                    <button onClick={toggleTheme} aria-label="Toggle dark mode"
                            className="rounded-lg p-2 text-muted hover:bg-brand-soft hover:text-ink">
                        <Icon d={ICONS.moon} className="h-5 w-5 dark:hidden" />
                        <Icon d={ICONS.sun} className="hidden h-5 w-5 dark:block" />
                    </button>
                </header>

                <main className="mx-auto max-w-6xl p-4 sm:p-8">{children}</main>
            </div>
        </div>
    );
}