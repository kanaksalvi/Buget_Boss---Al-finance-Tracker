export function LogoMark({ className = "h-8 w-8", onDark = false }: { className?: string; onDark?: boolean }) {
    return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
            <rect width="32" height="32" rx="9" fill={onDark ? "rgba(255,255,255,0.18)" : "#4f46e5"} />
            <path d="M9 12.5A2.5 2.5 0 0111.5 10H21a1 1 0 011 1v1.5" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
            <rect x="8" y="12" width="17" height="11" rx="2.5" fill="#fff" />
            <rect x="19" y="15.5" width="7" height="4" rx="2" fill="#4f46e5" />
            <circle cx="21.5" cy="17.5" r="0.9" fill="#fff" />
        </svg>
    );
}

export default function Logo({ onDark = false }: { onDark?: boolean }) {
    return (
        <span className="flex items-center gap-2">
            <LogoMark onDark={onDark} />
            <span className="text-lg font-bold tracking-tight">Budget Boss</span>
        </span>
    );
}