"use client";

import { createContext, useContext, useState, ReactNode } from "react";

interface Product {
    id: number;
    name: string;
    version: string;
    status: string;
    salePrice: string;
    costPrice: string;
    attachments: File[];
}

interface BoM {
    id: number;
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
    addProduct: (product: Product) => void;
    updateProduct: (product: Product) => void;
    addBoM: (bom: BoM) => void;
    updateBoM: (bom: BoM) => void;
    addECO: (eco: ECO) => void;
    updateECO: (eco: ECO) => void;
    addStage: (stage: string) => void;
    removeStage: (stage: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppDataProvider = ({ children }: { children: ReactNode }) => {
    const [data, setData] = useState<AppData>({
        products: [
            { id: 1, name: "Iphone 17", version: "2", status: "Active", salePrice: "230", costPrice: "150", attachments: [] },
            { id: 2, name: "Desktop PC", version: "1.5", status: "Active", salePrice: "980", costPrice: "720", attachments: [] },
            { id: 3, name: "Tablet 10", version: "3.1", status: "Active", salePrice: "650", costPrice: "480", attachments: [] },
            { id: 4, name: "Monitor 24", version: "1.2", status: "Archived", salePrice: "320", costPrice: "210", attachments: [] },
        ],
        boms: [
            { id: 1, linkedProduct: "Laptop", reference: "(001)", status: "Active", quantity: 100, components: [], workOrders: [] },
            { id: 2, linkedProduct: "Desktop", reference: "(002)", status: "Active", quantity: 50, components: [], workOrders: [] },
            { id: 3, linkedProduct: "Tablet", reference: "(003)", status: "Archived", quantity: 75, components: [], workOrders: [] },
        ],
        ecos: [
            {
                id: "XYZ",
                title: "Change screw type",
                type: "BoM",
                product: "Laptop 17",
                status: "Pending",
                createdBy: "engineer",
                date: new Date().toISOString().split('T')[0],
                changes: 3,
                effectiveDate: "2024-02-01",
                createNewVersion: true
            },
            {
                id: "ABC",
                title: "Update processor",
                type: "Product",
                product: "Desktop PC",
                status: "Approved",
                createdBy: "engineer",
                date: "2024-01-18",
                changes: 2,
                effectiveDate: "2024-02-15",
                createNewVersion: false
            },
            {
                id: "DEF",
                title: "Modify assembly",
                type: "BoM",
                product: "Tablet 10",
                status: "Draft",
                createdBy: "engineer",
                date: "2024-01-22",
                changes: 5,
                effectiveDate: "2024-03-01",
                createNewVersion: true
            },
        ],
        stages: ["New", "Done"],
    });

    const addProduct = (product: Product) => {
        setData(prev => ({
            ...prev,
            products: [product, ...prev.products]
        }));
    };

    const updateProduct = (product: Product) => {
        setData(prev => ({
            ...prev,
            products: prev.products.map(p => p.id === product.id ? product : p)
        }));
    };

    const addBoM = (bom: BoM) => {
        setData(prev => ({
            ...prev,
            boms: [bom, ...prev.boms]
        }));
    };

    const updateBoM = (bom: BoM) => {
        setData(prev => ({
            ...prev,
            boms: prev.boms.map(b => b.id === bom.id ? bom : b)
        }));
    };

    const addECO = (eco: ECO) => {
        setData(prev => ({
            ...prev,
            ecos: [eco, ...prev.ecos]
        }));
    };

    const updateECO = (eco: ECO) => {
        setData(prev => ({
            ...prev,
            ecos: prev.ecos.map(e => e.id === eco.id ? eco : e)
        }));
    };

    const addStage = (stage: string) => {
        setData(prev => ({
            ...prev,
            stages: [...prev.stages, stage]
        }));
    };

    const removeStage = (stage: string) => {
        setData(prev => ({
            ...prev,
            stages: prev.stages.filter(s => s !== stage)
        }));
    };

    return (
        <AppContext.Provider value={{
            data,
            addProduct,
            updateProduct,
            addBoM,
            updateBoM,
            addECO,
            updateECO,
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
