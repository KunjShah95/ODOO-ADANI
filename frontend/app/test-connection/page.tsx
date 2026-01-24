"use client";

import { useEffect, useState } from "react";
import { fetchAPI } from "@/lib/api";

export default function TestConnectionPage() {
    const [status, setStatus] = useState<string>("Loading...");
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function checkConnection() {
            try {
                const data = await fetchAPI("/health");
                setStatus(JSON.stringify(data, null, 2));
            } catch (err: any) {
                setError(err.message);
                setStatus("Failed");
            }
        }

        checkConnection();
    }, []);

    return (
        <div className="p-10 font-sans">
            <h1 className="text-2xl font-bold mb-4">Backend Connection Test</h1>

            <div className="mb-4">
                <h2 className="text-xl font-semibold">Status:</h2>
                <p className={error ? "text-red-500" : "text-green-500"}>{error ? "Error" : "Success"}</p>
            </div>

            {error && (
                <div className="p-4 bg-red-100 border border-red-400 rounded">
                    <p className="font-mono text-sm">{error}</p>
                </div>
            )}

            {status !== "Failed" && (
                <div className="p-4 bg-gray-100 border border-gray-300 rounded">
                    <pre className="font-mono text-sm">{status}</pre>
                </div>
            )}
        </div>
    );
}
