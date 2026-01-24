const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

type FetchOptions = RequestInit & {
    headers?: Record<string, string>;
};

export async function fetchAPI(endpoint: string, options: FetchOptions = {}) {
    const { headers, ...rest } = options;

    const defaultHeaders = {
        "Content-Type": "application/json",
        ...headers,
    };

    const response = await fetch(`${API_URL}${endpoint}`, {
        headers: defaultHeaders,
        ...rest,
    });

    if (!response.ok) {
        throw new Error(`API Error: ${response.statusText}`);
    }

    return response.json();
}
