"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";

// Loads a list endpoint and gives back a reload() to call after changes.
export function useList<T>(path: string) {
    const [data, setData] = useState<T[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const reload = useCallback(() => {
        return api<T[]>(path)
            .then((d) => {
                setData(d);
                setError("");
            })
            .catch(() => setError("Could not load data. Is the backend running?"))
            .finally(() => setLoading(false));
    }, [path]);

    useEffect(() => {
        reload();
    }, [reload]);

    return { data, loading, error, reload };
}