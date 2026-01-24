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
    addBoM: (bom: BoM) => void;
    updateBoM: (bom: BoM) => void;
    addECO: (eco: ECO) => Promise<void>;
    updateECO: (eco: ECO) => Promise<void>;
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
                boms: boms.map((b: any) => ({ ...b, id: b.id.toString() })),
                ecos: ecos.map((e: any) => ({ ...e, id: e.id.toString() })),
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

    const addBoM = async (bom: BoM) => {
        try {
            const newBoM = await api.boms.create(bom);
            setData(prev => ({
                ...prev,
                boms: [newBoM, ...prev.boms]
            }));
        } catch (err) {
            console.error("Failed to create BoM:", err);
        }
    };

    const updateBoM = async (bom: BoM) => {
        try {
            await api.boms.update(bom.id, bom);
            setData(prev => ({
                ...prev,
                boms: prev.boms.map(b => b.id === bom.id ? bom : b)
            }));
        } catch (err) {
            console.error("Failed to update BoM:", err);
        }
    };

    const addECO = async (eco: ECO) => {
        try {
            const newEco = await api.ecos.create({
                title: eco.title,
                ecoType: eco.type.toUpperCase(), // Backend expects UPPERCASE
                product: eco.product,
                // Add other necessary fields
            });
            setData(prev => ({
                ...prev,
                ecos: [newEco, ...prev.ecos] // Ideally use returned data
            }));
        } catch (err) {
            console.error(err);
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

    const approveECO = async (id: string) => {
        try {
            await api.ecos.approve(id);
            setData(prev => ({
                ...prev,
                ecos: prev.ecos.map(e => e.id === id ? { ...e, status: "Approved" } : e)
            }));
        } catch (err) {
            console.error("Failed to approve ECO:", err);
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
