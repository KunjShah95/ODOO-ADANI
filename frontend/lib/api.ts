const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

type FetchOptions = RequestInit & {
    headers?: Record<string, string>;
};

export async function fetchAPI(endpoint: string, options: FetchOptions = {}) {
    const { headers, ...rest } = options;

    const token = typeof window !== 'undefined' ? localStorage.getItem("token") : null;

    const defaultHeaders: Record<string, string> = {
        ...headers,
    };

    if (!(options.body instanceof FormData)) {
        defaultHeaders["Content-Type"] = "application/json";
    }

    if (token) {
        defaultHeaders["Authorization"] = `Bearer ${token}`;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            headers: defaultHeaders,
            ...rest,
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        // Try to parse JSON, but handle cases where response might not be JSON
        let data: any;
        const contentType = response.headers.get("content-type");
        try {
            if (contentType && contentType.includes("application/json")) {
                data = await response.json();
            } else {
                const text = await response.text();
                // Try to parse as JSON if it looks like JSON
                try {
                    data = JSON.parse(text);
                } catch {
                    // If not JSON, create error object from text
                    data = { message: text || response.statusText };
                }
            }
        } catch (parseError) {
            // If JSON parsing fails, create a basic error object
            data = { message: `Failed to parse response: ${response.statusText}` };
        }

        if (!response.ok) {
            // Handle backend error formats:
            // 1. { errors: [{ path, message }] } - Validation errors
            // 2. { message: string, code?: string } - AppError format
            // 3. { message: string } - Generic error

            let errorMessage: string;

            // Check for validation errors array format
            if (data.errors && Array.isArray(data.errors) && data.errors.length > 0) {
                // Extract all error messages from the errors array
                const messages = data.errors
                    .map((e: any) => {
                        if (typeof e === "string") return e;
                        if (e && typeof e.message === "string") return e.message;
                        if (e && typeof e.path === "string" && typeof e.message === "string") {
                            return `${e.path}: ${e.message}`;
                        }
                        return null;
                    })
                    .filter((msg: string | null) => msg !== null);

                errorMessage = messages.length > 0
                    ? messages.join(", ")
                    : "Validation error";
            }
            // Check for message field (AppError or generic error)
            else if (data.message && typeof data.message === "string") {
                errorMessage = data.message;
            }
            // Fallback to status text
            else {
                errorMessage = `API Error: ${response.statusText}`;
            }

            // Create error with additional context
            const error = new Error(errorMessage);
            (error as any).status = response.status;
            (error as any).code = data.code;
            (error as any).errors = data.errors;
            throw error;
        }

        return data;
    } catch (error) {
        clearTimeout(timeoutId);
        if (error instanceof Error && error.name === 'AbortError') {
            throw new Error('Request timed out');
        }
        throw error;
    }
}

export const api = {
    auth: {
        login: (email: string, password: string) =>
            fetchAPI("/api/auth/login", {
                method: "POST",
                body: JSON.stringify({ email, password })
            }),
        signup: (username: string, email: string, password: string, role: string = "ENGINEER") =>
            fetchAPI("/api/auth/signup", {
                method: "POST",
                body: JSON.stringify({ username, email, password, role: role.toUpperCase() })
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
        submit: (id: string) => fetchAPI(`/api/ecos/${id}/submit`, { method: "PATCH" }),
        approve: (id: string, notes?: string) => fetchAPI(`/api/ecos/${id}/approve`, { method: "PATCH", body: JSON.stringify({ notes }) }),
        reject: (id: string, notes?: string) => fetchAPI(`/api/ecos/${id}/reject`, { method: "PATCH", body: JSON.stringify({ notes }) }),
    },
    stages: {
        getAll: () => fetchAPI("/api/stages"),
        create: (data: any) => fetchAPI("/api/stages", { method: "POST", body: JSON.stringify(data) }),
        delete: (id: string) => fetchAPI(`/api/stages/${id}`, { method: "DELETE" }),
    }
};
