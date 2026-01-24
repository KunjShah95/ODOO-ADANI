"use client";

import { motion } from "framer-motion";
import { Box, Search, Plus, Save, Trash2, ArrowLeft, Info, FileText } from "lucide-react";
import { useState } from "react";
import { useAppData } from "@/context/AppDataContext";

interface BoMPageProps {
    role: "engineer" | "approver" | "operations" | "admin";
}



interface WorkOrder {
    name: string;
    expectedDuration: string;
}

const BoMPage = ({ role }: BoMPageProps) => {
    const { data, addBoM, updateBoM } = useAppData();
    const boms = data.boms;
    const products = data.products;

    const [selectedBoM, setSelectedBoM] = useState<any | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [workOrderSearch, setWorkOrderSearch] = useState("");
    const [viewMode, setViewMode] = useState<"list" | "edit">("list");

    const [components, setComponents] = useState<string[]>([]);
    const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
    const [newComponent, setNewComponent] = useState("");
    const [newWorkOrder, setNewWorkOrder] = useState({ name: "", expectedDuration: "" });

    /** Next unused reference in BOM-001, BOM-002, ... series */
    const getNextReference = (): string => {
        const refs = boms.map(b => b.reference || "").filter(Boolean);
        const used = new Set(refs.map(r => {
            const m = r.match(/^BOM-(\d+)$/i);
            return m ? parseInt(m[1], 10) : 0;
        }).filter(n => n > 0));
        let n = 1;
        while (used.has(n)) n++;
        return `BOM-${String(n).padStart(3, "0")}`;
    };

    const filteredBoMs = (role === "operations"
        ? boms.filter(b => b.status === "Active")
        : boms
    ).filter(b => (b.linkedProduct || "").toLowerCase().includes(searchTerm.toLowerCase()));

    const handleNewBoM = () => {
        const newBoM = {
            id: "",
            linkedProduct: "",
            productId: "",
            reference: getNextReference(),
            status: "Draft",
            quantity: 1,
            components: [],
            workOrders: []
        };
        setSelectedBoM(newBoM);
        setComponents([]);
        setWorkOrders([]);
        setViewMode("edit");
    };

    const handleSelectBoM = (bom: any) => {
        setSelectedBoM(bom);
        setComponents(bom.components || []);
        setWorkOrders(bom.workOrders || []);
        setViewMode("edit");
    };

    const handleBackToList = () => {
        setViewMode("list");
        setSelectedBoM(null);
    };

    const handleAddComponent = () => {
        if (newComponent.trim()) {
            setComponents([...components, newComponent.trim()]);
            setNewComponent("");
        }
    };

    const handleRemoveComponent = (index: number) => {
        setComponents(components.filter((_, i) => i !== index));
    };

    const handleAddWorkOrder = () => {
        if (newWorkOrder.name.trim()) {
            setWorkOrders([...workOrders, newWorkOrder]);
            setNewWorkOrder({ name: "", expectedDuration: "" });
        }
    };

    const handleRemoveWorkOrder = (index: number) => {
        setWorkOrders(workOrders.filter((_, i) => i !== index));
    };

    const handleSave = async () => {
        if (!selectedBoM) return;
        
        if (!selectedBoM.productId && !selectedBoM.linkedProduct) {
            alert("Please select a finished product!");
            return;
        }

        try {
            // Find product ID if only name is provided
            let productId = selectedBoM.productId;
            if (!productId && selectedBoM.linkedProduct) {
                const product = products.find(p => p.name === selectedBoM.linkedProduct);
                if (!product) {
                    alert("Product not found! Please select a valid product.");
                    return;
                }
                productId = product.id;
            }

            const operations = workOrders.map(wo => {
                let timeMinutes = 0;
                const duration = (wo.expectedDuration || "").toLowerCase();
                const hoursMatch = duration.match(/(\d+)\s*h/);
                const minutesMatch = duration.match(/(\d+)\s*min/);
                if (hoursMatch) timeMinutes += parseInt(hoursMatch[1], 10) * 60;
                if (minutesMatch) timeMinutes += parseInt(minutesMatch[1], 10);
                if (timeMinutes === 0) timeMinutes = 30;
                return { operationName: wo.name, timeMinutes };
            });

            const reference = (selectedBoM.reference || "").trim();
            if (!reference) {
                alert("Reference is required (e.g. BOM-001).");
                return;
            }

            if (selectedBoM.id) {
                await updateBoM({
                    id: selectedBoM.id,
                    linkedProduct: selectedBoM.linkedProduct,
                    reference,
                    status: selectedBoM.status || "Active",
                    quantity: selectedBoM.quantity || 1,
                    components,
                    workOrders
                });
                alert(`BOM updated successfully!`);
            } else {
                await addBoM({
                    id: "",
                    linkedProduct: selectedBoM.linkedProduct,
                    reference,
                    status: "Active",
                    quantity: selectedBoM.quantity || 1,
                    components,
                    workOrders
                }, productId, components, operations);
                alert(`BOM created successfully!`);
            }
            
            setViewMode("list"); // Return to list after save
        } catch (err) {
            alert(`Failed to save BOM: ${err instanceof Error ? err.message : 'Unknown error'}`);
        }
    };

    const filteredWorkOrders = workOrders.filter(wo =>
        (wo.name || "").toLowerCase().includes(workOrderSearch.toLowerCase())
    );

    if (viewMode === "edit" && selectedBoM) {
        return (
            <div className="space-y-6">
                {/* Header with Back Button */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <motion.button
                            onClick={handleBackToList}
                            className="w-10 h-10 bg-[#232A4A] hover:bg-[#2A3250] rounded-xl flex items-center justify-center text-gray-400 hover:text-white"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </motion.button>
                        <div>
                            <h1 className="text-3xl font-bold text-white mb-1">Bill of Material - {selectedBoM.linkedProduct}</h1>
                            <p className="text-gray-400 text-sm">Reference: {selectedBoM.reference}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <motion.button
                            onClick={() => alert("Print functionality")}
                            className="px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 rounded-lg text-sm font-semibold border border-blue-500/30"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            Print
                        </motion.button>
                        <motion.button
                            onClick={handleSave}
                            className="px-6 py-2 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg flex items-center gap-2"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <Save className="w-4 h-4" />
                            Save
                        </motion.button>
                    </div>
                </div>

                {/* BoM Details Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-[#1A1F3F] rounded-2xl border-2 border-[#2D3561] p-6 space-y-6"
                >
                    {/* Finished Product Info */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-4 border-b border-[#2D3561]">
                        <div>
                            <label className="block text-gray-400 text-sm mb-2">Finished Product *</label>
                            {selectedBoM.id ? (
                                <div className="bg-[#232A4A] rounded-lg p-3 border border-[#2D3561]">
                                    <p className="text-white font-medium">{selectedBoM.linkedProduct}</p>
                                </div>
                            ) : (
                                <select
                                    value={selectedBoM.productId || ""}
                                    onChange={(e) => {
                                        const product = products.find(p => p.id === e.target.value);
                                        setSelectedBoM({ 
                                            ...selectedBoM, 
                                            productId: e.target.value,
                                            linkedProduct: product?.name || ""
                                        });
                                    }}
                                    className="w-full bg-[#232A4A] rounded-lg p-3 border border-[#2D3561] text-white focus:border-purple-500 focus:outline-none"
                                >
                                    <option value="">Select a product</option>
                                    {products.map(p => (
                                        <option key={p.id} value={p.id}>
                                            {p.name} (v{p.version})
                                        </option>
                                    ))}
                                </select>
                            )}
                        </div>
                        <div>
                            <label className="block text-gray-400 text-sm mb-2">Quantity</label>
                            <input
                                type="number"
                                value={selectedBoM.quantity}
                                onChange={(e) => setSelectedBoM({ ...selectedBoM, quantity: parseInt(e.target.value) || 0 })}
                                className="w-full bg-[#232A4A] rounded-lg p-3 border border-[#2D3561] text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-gray-400 text-sm mb-2">Reference (auto-suggested, editable)</label>
                            <input
                                type="text"
                                value={selectedBoM.reference}
                                onChange={(e) => setSelectedBoM({ ...selectedBoM, reference: e.target.value })}
                                placeholder="e.g. BOM-001"
                                className="w-full bg-[#232A4A] rounded-lg p-3 border border-[#2D3561] text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none"
                            />
                            <p className="text-gray-500 text-xs mt-1">Use value at save. Next unused in BOM-001, BOM-002…</p>
                        </div>
                    </div>

                    {/* Components Section */}
                    <div>
                        <div className="bg-red-500/20 border-2 border-red-500/50 rounded-lg p-3 mb-3">
                            <span className="text-red-300 font-semibold text-sm">Components</span>
                        </div>

                        <div className="space-y-2 mb-3">
                            {components.map((component, index) => (
                                <div key={index} className="flex items-center gap-2 bg-[#232A4A] rounded-lg p-3 border border-[#2D3561]">
                                    <span className="flex-1 text-white">{component}</span>
                                    <motion.button
                                        onClick={() => handleRemoveComponent(index)}
                                        className="p-1 text-red-400 hover:text-red-300"
                                        whileHover={{ scale: 1.1 }}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </motion.button>
                                </div>
                            ))}
                            {components.length === 0 && (
                                <div className="bg-[#232A4A] rounded-lg p-4 text-center text-gray-500 text-sm">
                                    No components defined. Type and add below.
                                </div>
                            )}
                        </div>

                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={newComponent}
                                onChange={(e) => setNewComponent(e.target.value)}
                                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddComponent(); } }}
                                placeholder="Type component description..."
                                className="flex-1 bg-[#232A4A] rounded-lg p-3 border border-[#2D3561] text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none"
                            />
                            <motion.button
                                onClick={handleAddComponent}
                                className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg font-semibold"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <Plus className="w-5 h-5" />
                            </motion.button>
                        </div>
                    </div>

                    {/* Work Orders Section */}
                    <div>
                        <div className="bg-red-500/20 border-2 border-red-500/50 rounded-lg p-3 mb-3">
                            <span className="text-red-300 font-semibold text-sm">Work Orders</span>
                        </div>

                        {/* Work Order Search */}
                        <div className="mb-3">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    type="text"
                                    value={workOrderSearch}
                                    onChange={(e) => setWorkOrderSearch(e.target.value)}
                                    placeholder="Search work orders based on Finished Product..."
                                    className="w-full pl-10 pr-4 py-2 bg-[#232A4A] border border-[#2D3561] rounded-lg text-white text-sm placeholder-gray-500 focus:border-purple-500 focus:outline-none"
                                />
                            </div>
                        </div>

                        <div className="space-y-2 mb-3">
                            {filteredWorkOrders.map((order, index) => (
                                <div key={index} className="flex items-center gap-3 bg-[#232A4A] rounded-lg p-3 border border-[#2D3561]">
                                    <div className="flex-1">
                                        <p className="text-white font-medium">{order.name}</p>
                                        <p className="text-gray-400 text-sm">Expected Duration: {order.expectedDuration}</p>
                                    </div>
                                    <motion.button
                                        onClick={() => handleRemoveWorkOrder(index)}
                                        className="p-1 text-red-400 hover:text-red-300"
                                        whileHover={{ scale: 1.1 }}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </motion.button>
                                </div>
                            ))}
                            {filteredWorkOrders.length === 0 && workOrders.length > 0 && (
                                <div className="bg-[#232A4A] rounded-lg p-4 text-center text-gray-500 text-sm">
                                    No work orders match your search
                                </div>
                            )}
                            {workOrders.length === 0 && (
                                <div className="bg-[#232A4A] rounded-lg p-4 text-center text-gray-500 text-sm">
                                    No work orders defined. Add a work order below.
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            <input
                                type="text"
                                value={newWorkOrder.name}
                                onChange={(e) => setNewWorkOrder({ ...newWorkOrder, name: e.target.value })}
                                placeholder="Work order name..."
                                className="bg-[#232A4A] rounded-lg p-3 border border-[#2D3561] text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none"
                            />
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={newWorkOrder.expectedDuration}
                                    onChange={(e) => setNewWorkOrder({ ...newWorkOrder, expectedDuration: e.target.value })}
                                    placeholder="Duration (e.g., 2h 30min)"
                                    className="flex-1 bg-[#232A4A] rounded-lg p-3 border border-[#2D3561] text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none"
                                />
                                <motion.button
                                    onClick={handleAddWorkOrder}
                                    className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg font-semibold"
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <Plus className="w-5 h-5" />
                                </motion.button>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Bills of Materials</h1>
                    <p className="text-gray-400 text-sm">Manage BoM structures and components</p>
                </div>
                {(role === "engineer" || role === "admin") && (
                    <motion.button
                        onClick={handleNewBoM}
                        className="px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white font-semibold rounded-xl transition-all shadow-lg shadow-purple-500/30 flex items-center gap-2"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <Plus className="w-5 h-5" />
                        New
                    </motion.button>
                )}
            </div>

            {/* BoM List */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#1A1F3F] rounded-2xl border-2 border-[#2D3561] overflow-hidden"
            >
                <div className="bg-[#232A4A] p-4 border-b border-[#2D3561] flex items-center justify-between">
                    <div className="flex items-center gap-2 text-white font-semibold">
                        <Box className="w-5 h-5" />
                        <span>Bills of Materials ({filteredBoMs.length})</span>
                    </div>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search BoMs..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 pr-4 py-2 bg-[#1A1F3F] border border-[#2D3561] rounded-lg text-white text-sm placeholder-gray-500 focus:border-purple-500 focus:outline-none w-64"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-[#2D3561] bg-[#1A1F3F]">
                                <th className="text-left py-4 px-6 text-gray-300 font-semibold text-sm">Finished Product</th>
                                <th className="text-left py-4 px-6 text-gray-300 font-semibold text-sm">Reference</th>
                                <th className="text-left py-4 px-6 text-gray-300 font-semibold text-sm">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredBoMs.map((bom, index) => (
                                <motion.tr
                                    key={bom.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    onClick={() => handleSelectBoM(bom)}
                                    className="border-b border-[#2D3561] hover:bg-[#232A4A] transition-colors cursor-pointer"
                                >
                                    <td className="py-4 px-6 text-white font-medium">{bom.linkedProduct}</td>
                                    <td className="py-4 px-6 text-gray-300">{bom.reference}</td>
                                    <td className="py-4 px-6">
                                        <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${bom.status === "Active"
                                            ? "bg-green-500/20 text-green-300 border border-green-500/30"
                                            : "bg-gray-500/20 text-gray-400 border border-gray-500/30"
                                            }`}>
                                            {bom.status}
                                        </span>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </div>
    );
};

export default BoMPage;
