"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, setToken } from "@/lib/api";
import Logo, { LogoMark } from "@/components/Logo";

export default function LoginPage() {
    const router = useRouter();
    const [mode, setMode] = useState<"login" | "register">("login");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const body =
                mode === "register" ? { name, email, password } : { email, password };
            const data = await api<{ token: string }>(`/api/auth/${mode}`, {
                method: "POST",
                body: JSON.stringify(body),
            });
            setToken(data.token);
            router.push("/dashboard");
        } catch {
            setError(mode === "login" ? "Email or password is incorrect." : "Could not create your account. Try a different email.");
        } finally {
            setLoading(false);
        }
    }

    const input =
        "w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm placeholder:text-muted";

    return (
        <main className="grid min-h-screen lg:grid-cols-2">
            <section className="hidden flex-col justify-between bg-hero p-12 text-white lg:flex">
                <Logo onDark />
                <div>
                    <h2 className="max-w-md text-4xl font-bold leading-tight tracking-tight">
                        Know where your money goes before the month ends.
                    </h2>
                    <p className="mt-4 max-w-md text-white/70">
                        Log spending, set budgets and track goals in one place.
                    </p>
                </div>
                <p className="text-sm text-white/60">Built by Kanak</p>
            </section>

            <section className="flex items-center justify-center p-6">
                <form onSubmit={submit} className="w-full max-w-sm space-y-4">
   <div className="flex items-center gap-3 pb-2 lg:hidden">
    <LogoMark className="h-12 w-12" />
    <span className="text-2xl font-bold tracking-tight">Budget Boss</span>
</div>
    <h1 className="text-2xl font-bold tracking-tight">
                        {mode === "login" ? "Welcome back" : "Create your account"}
                    </h1>
                    <p className="text-sm text-muted">
                        {mode === "login" ? "Log in to see your finances." : "It takes less than a minute."}
                    </p>

                    {mode === "register" && (
                        <input className={input} placeholder="Name"
                               value={name} onChange={(e) => setName(e.target.value)} required />
                    )}
                    <input className={input} type="email" placeholder="Email"
                           value={email} onChange={(e) => setEmail(e.target.value)} required />
                    <input className={input} type="password" placeholder="Password"
                           value={password} onChange={(e) => setPassword(e.target.value)} required />

                    {error && <p className="text-sm text-expense">{error}</p>}

                    <button disabled={loading}
                            className="w-full rounded-lg bg-hero py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50">
                        {loading ? "Please wait..." : mode === "login" ? "Log in" : "Create account"}
                    </button>

                    <button type="button" className="text-sm text-muted underline hover:text-ink"
                            onClick={() => setMode(mode === "login" ? "register" : "login")}>
                        {mode === "login" ? "Need an account? Register" : "Have an account? Log in"}
                    </button>
                </form>
            </section>
        </main>
    );
}
