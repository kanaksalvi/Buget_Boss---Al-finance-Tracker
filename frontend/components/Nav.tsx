"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearToken } from "@/lib/api";

export default function Nav() {
    const pathname = usePathname();
    const router = useRouter();

    const link = (href: string, label: string) => (
        <Link
            href={href}
            className={pathname === href ? "font-semibold underline" : "text-gray-600 hover:text-black"}
        >
            {label}
        </Link>
    );

    return (
        <header className="flex items-center justify-between">
            <nav className="flex gap-4">
                {link("/dashboard", "Dashboard")}
                {link("/transactions", "Transactions")}
            </nav>
            <button
                onClick={() => {
                    clearToken();
                    router.push("/login");
                }}
                className="text-sm underline"
            >
                Log out
            </button>
        </header>
    );
}









































