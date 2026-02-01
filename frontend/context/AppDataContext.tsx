"use client";

import { createContext, useContext, useState, useEffect, ReactNode, useCallback, useMemo } from "react";
import { api } from "@/lib/api";

// ============================================
// Type Definitions
// ============================================

export interface User {
    id: string;
    email: string;
    name: string | null;
    role: "ENGINEER" | "APPROVER" | "ADMIN" | "OPERATIONS";
}

export interface Product {
    id: string;
    name: string;
    version: string;
    status: "Active" | "Archived" | string;
    salePrice: number;
    costPrice: number;
    attachments: File[];
    createdAt?: string;
}

export interface BoM {
    id: string;
    linkedProduct: string;
    reference: string;
    status: "Active" | "Archived" | string;
    quantity: number;
    components: string[];
    workOrders: { name: string; expectedDuration: string }[];
}

export interface ECO {
    id: string;
    title: string;
    type: "Product" | "BoM";
    product: string;
    bom?: string;
    status: "Draft" | "Pending" | "Approved" | "Rejected" | string;
    createdBy: string;
    createdById?: string;
    date: string;
    changes: number;
    effectiveDate: string;
    createNewVersion: boolean;
    currentStage?: string;
    ecoType?: string;
}

export interface Stage {
    id: string;
    name: string;
    sequence: number;
    description?: string;
}

export interface AppData {
    products: Product[];
    boms: BoM[];
    ecos: ECO[];
    stages: Stage[];
}

export interface AppContextType {
    // User & Auth
    user: User | null;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    refreshUser: () => Promise<void>;
    
    // Data
    data: AppData;
    isLoading: boolean;
    error: string | null;
    refreshData: () => Promise<void>;
    
    // Products
    addProduct: (product: Product) => Promise<void>;
    updateProduct: (product: Product) => Promise<void>;
    deleteProduct: (id: string) => Promise<void>;
    
    // BOMs
    addBoM: (bom: BoM, productId?: string, rawComponents?: string[], operations?: Array<{ operationName: string; timeMinutes: number }>) => Promise<void>;
    updateBoM: (bom: BoM) => Promise<void>;
    deleteBoM: (id: string) => Promise<void>;
    
    // ECOs
    addECO: (eco: ECO) => Promise<void>;
    updateECO: (eco: ECO) => Promise<void>;
    submitECO: (id: string) => Promise<void>;
    approveECO: (id: string, notes?: string) => Promise<void>;
    rejectECO: (id: string, notes?: string) => Promise<void>;
    
    // Stages
    addStage: (stage: Omit<Stage, "id">) => Promise<void>;
    updateStage: (id: string, stage: Partial<Stage>) => Promise<void>;
    removeStage: (id: string) => Promise<void>;
    reorderStages: (stages: Array<{ id: string; sequence: number }>) => Promise<void>;
    
    // Utilities
    clearError: () => void;
    getProductById: (id: string) => Product | undefined;
    getBoMById: (id: string) => BoM | undefined;
    getECOById: (id: string) => ECO | undefined;
    searchProducts: (query: string) => Product[];
    searchECOs: (query: string) => ECO[];
}

// ============================================
// Data Transformation Utilities
// ============================================

const transformProduct = (p: any): Product => {
    const latestVersion = p.versions && p.versions.length > 0 ? p.versions[0] : null;
    return {
        ...p,
        id: p.id?.toString() || "",
        version: latestVersion ? latestVersion.versionNumber.toString() : "1.0",
        salePrice: latestVersion?.salePrice ?? p.salePrice ?? 0,
        costPrice: latestVersion?.costPrice ?? p.costPrice ?? 0,
        status: p.status === "ACTIVE" ? "Active" : (p.status === "ARCHIVED" ? "Archived" : p.status),
        attachments: []
    };
};

const transformBoM = (b: any): BoM => {
    const raw = (b.rawComponents || []) as string[];
    return {
        ...b,
        id: b.id?.toString() || "",
        linkedProduct: b.product?.name || b.productId || "",
        reference: b.reference || `BOM-${String(b.bomVersion || 1).padStart(3, "0")}`,
        status: b.status === "ACTIVE" ? "Active" : (b.status === "ARCHIVED" ? "Archived" : b.status),
        quantity: 1,
        components: raw.length > 0 ? raw : (b.components || []).map((c: any) => c.componentProduct?.name || c.componentProductId || ""),
        workOrders: (b.operations || []).map((op: any) => ({
            name: op.operationName,
            expectedDuration: `${op.timeMinutes} min`
        }))
    };
};

const transformECO = (e: any): ECO => {
    const stageToStatus: Record<string, string> = {
        "NEW": "Draft",
        "APPROVAL_1": "Pending",
        "APPROVAL_2": "Pending",
        "DONE": "Approved"
    };

    const hasRejected = e.approvals?.some((a: any) => a.status === "REJECTED");
    const status = hasRejected ? "Rejected" : (stageToStatus[e.currentStage] || e.currentStage || "Draft");

    return {
        ...e,
        id: e.id?.toString() || "",
        status,
        type: e.ecoType === "PRODUCT" ? "Product" : (e.ecoType === "BOM" ? "BoM" : e.ecoType),
        product: e.product?.name || e.productId || "",
        bom: e.bom?.reference || e.bomId || "",
        createdBy: e.user?.name || e.user?.email || e.createdBy || "",
        createdById: e.createdBy || e.user?.id,
        date: e.createdAt ? new Date(e.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        changes: 0,
        effectiveDate: e.changesData?.effectiveDate || "",
        createNewVersion: e.versionUpdate || false
    };
};

const parseDuration = (duration: string): number => {
    let timeMinutes = 30;
    const durationLower = duration.toLowerCase();
    const hoursMatch = durationLower.match(/(\d+)\s*h/);
    const minutesMatch = durationLower.match(/(\d+)\s*min/);
    if (hoursMatch) timeMinutes += parseInt(hoursMatch[1]) * 60;
    if (minutesMatch) timeMinutes += parseInt(minutesMatch[1]);
    return timeMinutes;
};

// ============================================
// Context Creation
// ============================================

const AppContext = createContext<AppContextType | undefined>(undefined);

// ============================================
// Provider Component
// ============================================

export const AppDataProvider = ({ children }: { children: ReactNode }) => {
    // Auth State
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    // Data State
    const [data, setData] = useState<AppData>({
        products: [],
        boms: [],
        ecos: [],
        stages: [],
    });

    // Cache for offline support
    const [dataCache, setDataCache] = useState<{ products: any[]; boms: any[]; ecos: any[] } | null>(null);

    // ============================================
    // Authentication Functions
    // ============================================

    const login = useCallback(async (email: string, password: string) => {
        setError(null);
        try {
            const result = await api.auth.login(email, password);
            localStorage.setItem("token", result.token);
            localStorage.setItem("userId", result.user.id);
            setUser({
                id: result.user.id,
                email: result.user.email,
                name: result.user.name,
                role: result.user.role as User["role"]
            });
        } catch (err) {
            const message = err instanceof Error ? err.message : "Login failed";
            setError(message);
            throw err;
        }
    }, []);

    const logout = useCallback(async () => {
        try {
            await api.auth.logout();
        } catch (err) {
            console.error("Logout error:", err);
        } finally {
            localStorage.removeItem("token");
            localStorage.removeItem("userId");
            setUser(null);
            setData({ products: [], boms: [], ecos: [], stages: [] });
        }
    }, []);

    const refreshUser = useCallback(async () => {
        const token = localStorage.getItem("token");
        if (!token) return;
        
        try {
            const userData = await api.auth.getMe();
            setUser({
                id: userData.id,
                email: userData.email,
                name: userData.name,
                role: userData.role as User["role"]
            });
        } catch (err) {
            console.error("Failed to refresh user:", err);
            await logout();
        }
    }, [logout]);

    // ============================================
    // Data Fetching with Caching
    // ============================================

    const refreshData = useCallback(async (forceRefresh = false) => {
        if (isLoading && !forceRefresh) return;
        
        setIsLoading(true);
        setError(null);
        
        try {
            // Check cache for offline support
            const cachedData = !forceRefresh ? dataCache : null;
            
            if (cachedData) {
                // Use cached data
                setData({
                    products: cachedData.products.map(transformProduct),
                    boms: cachedData.boms.map(transformBoM),
                    ecos: cachedData.ecos.map(transformECO),
                    stages: data.stages
                });
            }
            
            // Fetch fresh data
            const [products, boms, ecos] = await Promise.all([
                api.products.getAll().catch(() => []),
                api.boms.getAll().catch(() => []),
                api.ecos.getAll().catch(() => []),
            ]);
            
            // Update cache
            const newCache = { products, boms, ecos };
            setDataCache(newCache);
            
            // Update state
            setData({
                products: products.map(transformProduct),
                boms: boms.map(transformBoM),
                ecos: ecos.map(transformECO),
                stages: data.stages
            });
        } catch (err) {
            console.error("Failed to fetch data:", err);
            setError(err instanceof Error ? err.message : "Failed to fetch data");
            
            // Try to use cache on error
            if (dataCache) {
                setData({
                    products: dataCache.products.map(transformProduct),
                    boms: dataCache.boms.map(transformBoM),
                    ecos: dataCache.ecos.map(transformECO),
                    stages: data.stages
                });
            }
        } finally {
            setIsLoading(false);
        }
    }, [isLoading, dataCache, data.stages]);

    // ============================================
    // Product Operations
    // ============================================

    const addProduct = useCallback(async (product: Product) => {
        setError(null);
        try {
            const productPayload = {
                name: product.name,
                salePrice: Number(product.salePrice),
                costPrice: Number(product.costPrice)
            };

            if (product.attachments && product.attachments.length > 0) {
                const formData = new FormData();
                formData.append("product", JSON.stringify(productPayload));
                formData.append("file", product.attachments[0]);
                await api.products.create(formData);
            } else {
                await api.products.create(productPayload);
            }

            await refreshData(true);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to add product";
            setError(message);
            throw err;
        }
    }, [refreshData]);

    const updateProduct = useCallback(async (product: Product) => {
        setError(null);
        try {
            await api.products.update(product.id, {
                name: product.name,
                salePrice: product.salePrice,
                costPrice: product.costPrice,
                status: product.status === "Active" ? "ACTIVE" : (product.status === "Archived" ? "ARCHIVED" : product.status)
            });
            await refreshData(true);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to update product";
            setError(message);
            throw err;
        }
    }, [refreshData]);

    const deleteProduct = useCallback(async (id: string) => {
        setError(null);
        try {
            await api.products.delete(id);
            await refreshData(true);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to delete product";
            setError(message);
            throw err;
        }
    }, [refreshData]);

    // ============================================
    // BOM Operations
    // ============================================

    const addBoM = useCallback(async (bom: BoM, productId?: string, rawComponents?: string[], operations?: Array<{ operationName: string; timeMinutes: number }>) => {
        setError(null);
        try {
            let finalProductId = productId;
            if (!finalProductId && bom.linkedProduct) {
                const product = data.products.find(p => p.name === bom.linkedProduct);
                if (!product) throw new Error("Product not found");
                finalProductId = product.id;
            }

            const bomOperations = operations || (bom.workOrders || []).map((wo) => ({
                operationName: wo.name,
                timeMinutes: parseDuration(wo.expectedDuration)
            }));

            const bomPayload = {
                productId: finalProductId!,
                reference: bom.reference || "BOM-001",
                rawComponents: rawComponents ?? (bom.components || []),
                components: [],
                operations: bomOperations
            };

            await api.boms.create(bomPayload);
            await refreshData(true);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to create BoM";
            setError(message);
            throw err;
        }
    }, [data.products, refreshData]);

    const updateBoM = useCallback(async (bom: BoM) => {
        setError(null);
        try {
            const ops = (bom.workOrders || []).map((wo) => ({
                operationName: wo.name,
                timeMinutes: parseDuration(wo.expectedDuration)
            }));

            const payload: any = {};
            if (bom.reference) payload.reference = bom.reference;
            if (bom.components) payload.rawComponents = bom.components;
            if (ops.length > 0) payload.operations = ops;

            await api.boms.update(bom.id, payload);
            await refreshData(true);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to update BoM";
            setError(message);
            throw err;
        }
    }, [refreshData]);

    const deleteBoM = useCallback(async (id: string) => {
        setError(null);
        try {
            await api.boms.delete(id);
            await refreshData(true);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to delete BoM";
            setError(message);
            throw err;
        }
    }, [refreshData]);

    // ============================================
    // ECO Operations
    // ============================================

    const addECO = useCallback(async (eco: ECO) => {
        setError(null);
        try {
            let productId: string | undefined;
            if (eco.product) {
                const product = data.products.find(p => p.name === eco.product);
                productId = product?.id;
            }

            let bomId: string | undefined;
            if (eco.bom) {
                const bom = data.boms.find(b => b.reference === eco.bom || b.id === eco.bom);
                bomId = bom?.id;
            }

            const ecoType = (eco.type ?? "Product").toString().toUpperCase();
            await api.ecos.create({
                title: eco.title,
                description: eco.title,
                ecoType: (ecoType === "BOM" ? "BOM" : "PRODUCT") as "PRODUCT" | "BOM",
                productId,
                bomId,
                versionUpdate: !!eco.createNewVersion,
                changesData: eco.effectiveDate ? { effectiveDate: eco.effectiveDate } : undefined
            });

            await refreshData(true);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to create ECO";
            setError(message);
            throw err;
        }
    }, [data.products, data.boms, refreshData]);

    const updateECO = useCallback(async (eco: ECO) => {
        setError(null);
        try {
            await api.ecos.update(eco.id, eco);
            await refreshData(true);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to update ECO";
            setError(message);
            throw err;
        }
    }, [refreshData]);

    const submitECO = useCallback(async (id: string) => {
        setError(null);
        try {
            await api.ecos.submit(id);
            await refreshData(true);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to submit ECO";
            setError(message);
            throw err;
        }
    }, [refreshData]);

    const approveECO = useCallback(async (id: string, notes?: string) => {
        setError(null);
        try {
            await api.ecos.approve(id, notes);
            await refreshData(true);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to approve ECO";
            setError(message);
            throw err;
        }
    }, [refreshData]);

    const rejectECO = useCallback(async (id: string, notes?: string) => {
        setError(null);
        try {
            await api.ecos.reject(id, notes);
            await refreshData(true);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to reject ECO";
            setError(message);
            throw err;
        }
    }, [refreshData]);

    // ============================================
    // Stage Operations
    // ============================================

    const addStage = useCallback(async (stage: Omit<Stage, "id">) => {
        setError(null);
        try {
            await api.stages.create({
                name: stage.name,
                sequence: stage.sequence,
                description: stage.description
            });
            await refreshData(true);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to add stage";
            setError(message);
            throw err;
        }
    }, [refreshData]);

    const updateStage = useCallback(async (id: string, stage: Partial<Stage>) => {
        setError(null);
        try {
            // This would need an API endpoint
            console.warn("Update stage requires API endpoint");
            await refreshData(true);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to update stage";
            setError(message);
            throw err;
        }
    }, [refreshData]);

    const removeStage = useCallback(async (id: string) => {
        setError(null);
        try {
            // This would need an API endpoint with ID
            console.warn("Remove stage requires API endpoint with ID");
            await refreshData(true);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to remove stage";
            setError(message);
            throw err;
        }
    }, [refreshData]);

    const reorderStages = useCallback(async (stages: Array<{ id: string; sequence: number }>) => {
        setError(null);
        try {
            // This would need an API endpoint
            console.warn("Reorder stages requires API endpoint");
            await refreshData(true);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to reorder stages";
            setError(message);
            throw err;
        }
    }, [refreshData]);

    // ============================================
    // Utility Functions
    // ============================================

    const getProductById = useCallback((id: string) => {
        return data.products.find(p => p.id === id);
    }, [data.products]);

    const getBoMById = useCallback((id: string) => {
        return data.boms.find(b => b.id === id);
    }, [data.boms]);

    const getECOById = useCallback((id: string) => {
        return data.ecos.find(e => e.id === id);
    }, [data.ecos]);

    const searchProducts = useCallback((query: string) => {
        if (!query.trim()) return data.products;
        const lowerQuery = query.toLowerCase();
        return data.products.filter(p => 
            p.name.toLowerCase().includes(lowerQuery) ||
            p.version.includes(query)
        );
    }, [data.products]);

    const searchECOs = useCallback((query: string) => {
        if (!query.trim()) return data.ecos;
        const lowerQuery = query.toLowerCase();
        return data.ecos.filter(e => 
            e.title.toLowerCase().includes(lowerQuery) ||
            e.id.toLowerCase().includes(lowerQuery) ||
            e.product.toLowerCase().includes(lowerQuery)
        );
    }, [data.ecos]);

    // ============================================
    // Effects
    // ============================================

    // Initialize auth state
    useEffect(() => {
        const token = localStorage.getItem("token");
        const userId = localStorage.getItem("userId");
        
        if (token && userId) {
            setUser({
                id: userId,
                email: "",
                name: null,
                role: "ENGINEER"
            });
            refreshData();
        }
    }, [refreshData]);

    // ============================================
    // Context Value
    // ============================================

    const value = useMemo<AppContextType>(() => ({
        // User & Auth
        user,
        isAuthenticated: !!user,
        login,
        logout,
        refreshUser,
        
        // Data
        data,
        isLoading,
        error,
        refreshData: () => refreshData(true),
        
        // Products
        addProduct,
        updateProduct,
        deleteProduct,
        
        // BOMs
        addBoM,
        updateBoM,
        deleteBoM,
        
        // ECOs
        addECO,
        updateECO,
        submitECO,
        approveECO,
        rejectECO,
        
        // Stages
        addStage,
        updateStage,
        removeStage,
        reorderStages,
        
        // Utilities
        clearError: () => setError(null),
        getProductById,
        getBoMById,
        getECOById,
        searchProducts,
        searchECOs,
    }), [user, data, isLoading, error, login, logout, refreshUser, refreshData, addProduct, updateProduct, deleteProduct, addBoM, updateBoM, deleteBoM, addECO, updateECO, submitECO, approveECO, rejectECO, addStage, updateStage, removeStage, reorderStages, getProductById, getBoMById, getECOById, searchProducts, searchECOs]);

    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    );
};

// ============================================
// Hook
// ============================================

export const useAppData = () => {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error("useAppData must be used within AppDataProvider");
    }
    return context;
};
