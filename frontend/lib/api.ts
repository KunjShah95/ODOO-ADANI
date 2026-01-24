const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

type FetchOptions = RequestInit & {
    headers?: Record<string, string>;
};

export async function fetchAPI(endpoint: string, options: FetchOptions = {}) {
    const { headers, ...rest } = options;

    const token = localStorage.getItem("token");

    const defaultHeaders: Record<string, string> = {
        ...headers,
    };

    if (!(options.body instanceof FormData)) {
        defaultHeaders["Content-Type"] = "application/json";
    }

    if (token) {
        defaultHeaders["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        headers: defaultHeaders,
        ...rest,
    });

    const data = await response.json();

    if (!response.ok) {
        // Handle backend error format: { errors: [{ path, message }] } or { message: string }
        let errorMessage = data.message;
        if (!errorMessage && data.errors && Array.isArray(data.errors) && data.errors.length > 0) {
            errorMessage = data.errors[0].message || data.errors.map((e: any) => e.message).join(", ");
        }
        if (!errorMessage) {
            errorMessage = `API Error: ${response.statusText}`;
        }
        throw new Error(errorMessage);
    }

    return data;
}

export const api = {
    auth: {
        login: (email: string, password: string) =>
            fetchAPI("/api/auth/login", {
                method: "POST",
                body: JSON.stringify({ email, password })
            }),
        signup: (username: string, email: string, password: string) =>
            fetchAPI("/api/auth/signup", {
                method: "POST",
                body: JSON.stringify({ username, email, password })
            }),
        getMe: () => fetchAPI("/api/auth/me"),
        logout: () => {
            localStorage.removeItem("token");
            return fetchAPI("/api/auth/logout", { method: "POST" });
        }
    },
    products: {
        getAll: () => fetchAPI("/api/products"),
        create: (data: any) => {
            // If data is FormData, send it directly; otherwise stringify JSON
            if (data instanceof FormData) {
                return fetchAPI("/api/products", { method: "POST", body: data });
            }
            return fetchAPI("/api/products", { method: "POST", body: JSON.stringify(data) });
        },
        update: (id: string, data: any) => fetchAPI(`/api/products/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
        delete: (id: string) => fetchAPI(`/api/products/${id}`, { method: "DELETE" }),
    },
    boms: {
        getAll: () => fetchAPI("/api/boms"),
        create: (data: any) => fetchAPI("/api/boms", { method: "POST", body: JSON.stringify(data) }),
        update: (id: string, data: any) => fetchAPI(`/api/boms/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
        delete: (id: string) => fetchAPI(`/api/boms/${id}`, { method: "DELETE" }),
    },
    ecos: {
        getAll: () => fetchAPI("/api/ecos"),
        create: (data: any) => fetchAPI("/api/ecos", { method: "POST", body: JSON.stringify(data) }),
        update: (id: string, data: any) => fetchAPI(`/api/ecos/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
        approve: (id: string) => fetchAPI(`/api/ecos/${id}/approve`, { method: "PATCH" }),
        reject: (id: string) => fetchAPI(`/api/ecos/${id}/reject`, { method: "PATCH" }),
    },
    stages: {
        getAll: () => fetchAPI("/api/stages"),
        create: (data: any) => fetchAPI("/api/stages", { method: "POST", body: JSON.stringify(data) }),
        delete: (id: string) => fetchAPI(`/api/stages/${id}`, { method: "DELETE" }),
    }
};
