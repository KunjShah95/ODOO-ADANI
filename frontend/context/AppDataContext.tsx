"use client";

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { api } from "@/lib/api";

interface Product {
    id: string; // Changed to string
    name: string;
    version: string;
    status: string;
    salePrice: number; // Changed to number to match backend
    costPrice: number; // Changed to number to match backend
    attachments: File[];
}

interface BoM {
    id: string; // Changed to string
    linkedProduct: string;
    reference: string;
    status: string;
    quantity: number;
    components: string[];
    workOrders: { name: string; expectedDuration: string }[];
}

interface ECO {
    id: string;
    title: string;
    type: "Product" | "BoM";
    product: string;
    bom?: string;
    status: string;
    createdBy: string;
    createdById?: string; // User ID of creator
    date: string;
    changes: number;
    effectiveDate: string;
    createNewVersion: boolean;
}

interface AppData {
    products: Product[];
    boms: BoM[];
    ecos: ECO[];
    stages: string[];
}

interface AppContextType {
    data: AppData;
    isLoading: boolean;
    refreshData: () => Promise<void>;
    addProduct: (product: Product) => Promise<void>;
    updateProduct: (product: Product) => void;
    addBoM: (bom: BoM, productId?: string, rawComponents?: string[], operations?: Array<{ operationName: string; timeMinutes: number }>) => Promise<void>;
    updateBoM: (bom: BoM) => void;
    addECO: (eco: ECO) => Promise<void>;
    updateECO: (eco: ECO) => Promise<void>;
    submitECO: (id: string) => Promise<void>;
    approveECO: (id: string) => Promise<void>;
    rejectECO: (id: string) => Promise<void>;
    addStage: (stage: string) => Promise<void>;
    removeStage: (stage: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppDataProvider = ({ children }: { children: ReactNode }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [data, setData] = useState<AppData>({
        products: [],
        boms: [],
        ecos: [],
        stages: ["New", "Done"],
    });

    const refreshData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [products, boms, ecos] = await Promise.all([
                api.products.getAll().catch(() => []),
                api.boms.getAll().catch(() => []),
                api.ecos.getAll().catch(() => []),
            ]);

            setData(prev => ({
                ...prev,
                products: products.map((p: any) => {
                    // Map backend product structure to frontend format
                    // Backend has versions array, frontend expects version string
                    const latestVersion = p.versions && p.versions.length > 0
                        ? p.versions[0]
                        : null;
                    return {
                        ...p,
                        id: p.id.toString(),
                        version: latestVersion ? latestVersion.versionNumber.toString() : "1.0",
                        salePrice: latestVersion?.salePrice ?? p.salePrice ?? 0,
                        costPrice: latestVersion?.costPrice ?? p.costPrice ?? 0,
                        status: p.status === "ACTIVE" ? "Active" : (p.status === "ARCHIVED" ? "Archived" : p.status),
                        attachments: []
                    };
                }),
                boms: boms.map((b: any) => {
                    // Map backend BOM structure to frontend format
                    const raw = (b.rawComponents || []) as string[];
                    return {
                        ...b,
                        id: b.id.toString(),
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
                }),
                ecos: ecos.map((e: any) => {
                    // Map backend ECO structure to frontend format
                    // Backend uses currentStage (NEW, APPROVAL_1, DONE)
                    // Frontend expects status (Draft, Pending, Approved, Rejected)
                    const stageToStatus: Record<string, string> = {
                        "NEW": "Draft",
                        "APPROVAL_1": "Pending",
                        "APPROVAL_2": "Pending", // Keep for backward compatibility
                        "DONE": "Approved"
                    };

                    // Check if there are any rejected approvals
                    const hasRejected = e.approvals?.some((a: any) => a.status === "REJECTED");
                    const status = hasRejected ? "Rejected" : (stageToStatus[e.currentStage] || e.currentStage || "Draft");

                    return {
                        ...e,
                        id: e.id.toString(),
                        status: status,
                        type: e.ecoType === "PRODUCT" ? "Product" : (e.ecoType === "BOM" ? "BoM" : e.ecoType),
                        product: e.product?.name || e.productId || "",
                        bom: e.bom?.reference || e.bomId || "",
                        createdBy: e.user?.name || e.user?.email || e.createdBy || "",
                        createdById: e.createdBy || e.user?.id, // createdBy is the user ID in backend
                        date: e.createdAt ? new Date(e.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
                        changes: 0, // Can be calculated from changesData if needed
                        effectiveDate: e.changesData?.effectiveDate || "",
                        createNewVersion: e.versionUpdate || false
                    };
                }),
            }));
        } catch (error) {
            console.error("Failed to fetch data:", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Initial fetch if token exists
    useEffect(() => {
        if (localStorage.getItem("token")) {
            refreshData();
        }
    }, [refreshData]);

    const addProduct = async (product: Product) => {
        try {
            const productPayload = {
                name: product.name,
                salePrice: Number(product.salePrice),
                costPrice: Number(product.costPrice)
            };

            // If there are attachments, send FormData; otherwise send JSON
            if (product.attachments && product.attachments.length > 0) {
                const formData = new FormData();
                // Send product data as a JSON string field named 'product'
                formData.append("product", JSON.stringify(productPayload));
                formData.append("file", product.attachments[0]);
                await api.products.create(formData);
            } else {
                // Send as plain JSON when no file
                await api.products.create(productPayload);
            }

            // Refresh data from database to get the newly created product with all its fields
            await refreshData();
        } catch (err) {
            console.error(err);
            throw err; // Re-throw to allow error handling in the component
        }
    };

    const updateProduct = async (product: Product) => {
        try {
            await api.products.update(product.id, {
                name: product.name,
                salePrice: product.salePrice,
                costPrice: product.costPrice,
                status: product.status === "Active" ? "ACTIVE" : (product.status === "Archived" ? "ARCHIVED" : product.status)
            });
            // Refresh data from database to get updated product
            await refreshData();
        } catch (err) {
            console.error("Failed to update product:", err);
            throw err; // Re-throw to allow error handling in the component
        }
    };

    const addBoM = async (bom: BoM, productId?: string, rawComponents?: string[], operations?: Array<{ operationName: string; timeMinutes: number }>) => {
        try {
            let finalProductId = productId;
            if (!finalProductId && bom.linkedProduct) {
                const product = data.products.find(p => p.name === bom.linkedProduct);
                if (!product) {
                    throw new Error("Product not found");
                }
                finalProductId = product.id;
            }

            const bomOperations = operations || (bom.workOrders || []).map((wo: any) => {
                let timeMinutes = 30;
                if (wo.expectedDuration) {
                    const duration = wo.expectedDuration.toLowerCase();
                    const hoursMatch = duration.match(/(\d+)\s*h/);
                    const minutesMatch = duration.match(/(\d+)\s*min/);
                    if (hoursMatch) timeMinutes += parseInt(hoursMatch[1]) * 60;
                    if (minutesMatch) timeMinutes += parseInt(minutesMatch[1]);
                }
                return {
                    operationName: wo.name,
                    timeMinutes: timeMinutes
                };
            });

            const bomPayload = {
                productId: finalProductId!,
                reference: bom.reference || "BOM-001",
                rawComponents: rawComponents ?? (bom.components || []),
                components: [],
                operations: bomOperations
            };

            await api.boms.create(bomPayload);

            // Refresh data from database to get the newly created BOM with all its fields
            await refreshData();
        } catch (err) {
            console.error("Failed to create BoM:", err);
            throw err; // Re-throw to allow error handling in the component
        }
    };

    const updateBoM = async (bom: BoM) => {
        try {
            const ops = (bom.workOrders || []).map((wo: any) => {
                let timeMinutes = 30;
                if (wo.expectedDuration) {
                    const duration = wo.expectedDuration.toLowerCase();
                    const hoursMatch = duration.match(/(\d+)\s*h/);
                    const minutesMatch = duration.match(/(\d+)\s*min/);
                    if (hoursMatch) timeMinutes += parseInt(hoursMatch[1]) * 60;
                    if (minutesMatch) timeMinutes += parseInt(minutesMatch[1]);
                }
                return { operationName: wo.name, timeMinutes };
            });

            const payload: { reference?: string; rawComponents?: string[]; operations?: Array<{ operationName: string; timeMinutes: number }> } = {};
            if (bom.reference) payload.reference = bom.reference;
            if (bom.components) payload.rawComponents = bom.components;
            if (ops.length > 0) payload.operations = ops;

            await api.boms.update(bom.id, payload);

            // Refresh data from database to get updated BOM
            await refreshData();
        } catch (err) {
            console.error("Failed to update BoM:", err);
            throw err; // Re-throw to allow error handling in the component
        }
    };

    const addECO = async (eco: ECO) => {
        try {
            // Find product ID from product name if product is provided as string
            let productId: string | undefined;
            if (eco.product) {
                const product = data.products.find(p => p.name === eco.product);
                productId = product?.id;
            }

            // Find BOM ID from BOM reference if BOM is provided as string
            let bomId: string | undefined;
            if (eco.bom) {
                const bom = data.boms.find(b => b.reference === eco.bom || b.id === eco.bom);
                bomId = bom?.id;
            }

            const ecoType = (eco.type ?? "Product").toString().toUpperCase();
            const newEco = await api.ecos.create({
                title: eco.title,
                description: eco.title, // Use title as description if not provided
                ecoType: (ecoType === "BOM" ? "BOM" : "PRODUCT") as "PRODUCT" | "BOM",
                productId: productId,
                bomId: bomId,
                versionUpdate: !!eco.createNewVersion,
                changesData: eco.effectiveDate ? { effectiveDate: eco.effectiveDate } : undefined
            });

            // Refresh data from database to get the newly created ECO with all its fields
            await refreshData();
        } catch (err) {
            console.error("Failed to create ECO:", err);
            throw err; // Re-throw to allow error handling in the component
        }
    };

    const updateECO = async (eco: ECO) => {
        try {
            // General update
            await api.ecos.update(eco.id, eco);
            setData(prev => ({
                ...prev,
                ecos: prev.ecos.map(e => e.id === eco.id ? eco : e)
            }));
        } catch (err) {
            console.error("Failed to update ECO:", err);
        }
    };

    const submitECO = async (id: string) => {
        try {
            await api.ecos.submit(id);
            await refreshData(); // Refresh to get updated status
        } catch (err) {
            console.error("Failed to submit ECO:", err);
            throw err; // Re-throw to allow error handling in the component
        }
    };

    const approveECO = async (id: string) => {
        try {
            await api.ecos.approve(id);
            await refreshData(); // Refresh to get updated status
        } catch (err) {
            console.error("Failed to approve ECO:", err);
            throw err; // Re-throw to allow error handling in the component
        }
    };

    const rejectECO = async (id: string) => {
        try {
            await api.ecos.reject(id);
            setData(prev => ({
                ...prev,
                ecos: prev.ecos.map(e => e.id === id ? { ...e, status: "Rejected" } : e)
            }));
        } catch (err) {
            console.error("Failed to reject ECO:", err);
        }
    };

    const addStage = async (stage: string) => {
        try {
            const newStage = await api.stages.create({ name: stage, order: data.stages.length });
            setData(prev => ({
                ...prev,
                stages: [...prev.stages, newStage.name]
            }));
        } catch (err) {
            console.error("Failed to add stage:", err);
        }
    };

    const removeStage = async (stage: string) => {
        try {
            // We need ID to delete, but currently tracking by name string in local state.
            // Assumption: stage name is unique or we can find it.
            // Real fix: Change data.stages to object array with IDs.
            // For now, let's just log warning or try to find ID if possible, or mock locally until Stage interface is upgraded
            console.warn("Remove stage via API requires ID. Implementing local-only for now due to type mismatch.");

            setData(prev => ({
                ...prev,
                stages: prev.stages.filter(s => s !== stage)
            }));
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <AppContext.Provider value={{
            data,
            isLoading,
            refreshData,
            addProduct,
            updateProduct,
            addBoM,
            updateBoM,
            addECO,
            updateECO,
            submitECO,
            approveECO,
            rejectECO,
            addStage,
            removeStage
        }}>
            {children}
        </AppContext.Provider>
    );
};

export const useAppData = () => {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error("useAppData must be used within AppDataProvider");
    }
    return context;
};
