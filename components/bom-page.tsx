"use client";

import { motion } from "framer-motion";
import { Box, Search, Plus, Save, Trash2, ArrowLeft, Info, FileText } from "lucide-react";
import { useState } from "react";

interface BoMPageProps {
    role: "engineer" | "approver" | "operations" | "admin";
}

interface BoM {
    id: number;
    linkedProduct: string;
    reference: string;
    status: string;
    quantity: number;
    components: string[];
    workOrders: WorkOrder[];
}

interface WorkOrder {
    name: string;
    expectedDuration: string;
}

const BoMPage = ({ role }: BoMPageProps) => {
    const [selectedBoM, setSelectedBoM] = useState<BoM | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [workOrderSearch, setWorkOrderSearch] = useState("");
    const [viewMode, setViewMode] = useState<"list" | "edit">("list");

    // Editable components and work orders
    const [components, setComponents] = useState<string[]>([]);
    const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
    const [newComponent, setNewComponent] = useState("");
    const [newWorkOrder, setNewWorkOrder] = useState({ name: "", expectedDuration: "" });

    const [boms, setBoMs] = useState<BoM[]>([
        {
            id: 1,
            linkedProduct: "Laptop",
            reference: "(001)",
            status: "Active",
            quantity: 100,
            components: [],
            workOrders: []
        },
        {
            id: 2,
            linkedProduct: "Desktop",
            reference: "(002)",
            status: "Active",
            quantity: 50,
            components: [],
            workOrders: []
        },
        {
            id: 3,
            linkedProduct: "Tablet",
            reference: "(003)",
            status: "Archived",
            quantity: 75,
            components: [],
            workOrders: []
        },
    ]);

    const filteredBoMs = (role === "operations"
        ? boms.filter(b => b.status === "Active")
        : boms
    ).filter(b => b.linkedProduct.toLowerCase().includes(searchTerm.toLowerCase()));

    const handleNewBoM = () => {
        alert("Create New BoM dialog will open");
    };

    const handleSelectBoM = (bom: BoM) => {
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
            setComponents([...components, newComponent]);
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

    const handleSave = () => {
        if (selectedBoM) {
            const updatedBoM = {
                ...selectedBoM,
                components,
                workOrders
            };

            const updatedBoMs = boms.map(b =>
                b.id === selectedBoM.id ? updatedBoM : b
            );

            setBoMs(updatedBoMs);
            setSelectedBoM(updatedBoM);
            alert(`BoM saved!\nComponents: ${components.length}\nWork Orders: ${workOrders.length}`);
        }
    };

    const filteredWorkOrders = workOrders.filter(wo =>
        wo.name.toLowerCase().includes(workOrderSearch.toLowerCase())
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
                            <label className="block text-gray-400 text-sm mb-2">Finished Product</label>
                            <div className="bg-[#232A4A] rounded-lg p-3 border border-[#2D3561]">
                                <p className="text-white font-medium">{selectedBoM.linkedProduct}</p>
                            </div>
                        </div>
                        <div>
                            <label className="block text-gray-400 text-sm mb-2">Quantity</label>
                            <div className="bg-[#232A4A] rounded-lg p-3 border border-[#2D3561]">
                                <p className="text-white font-medium">{selectedBoM.quantity}</p>
                            </div>
                        </div>
                        <div>
                            <label className="block text-gray-400 text-sm mb-2">Reference</label>
                            <div className="bg-[#232A4A] rounded-lg p-3 border border-[#2D3561]">
                                <p className="text-white font-medium">{selectedBoM.reference}</p>
                            </div>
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
                                    No components defined. Add a component below.
                                </div>
                            )}
                        </div>

                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={newComponent}
                                onChange={(e) => setNewComponent(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleAddComponent()}
                                placeholder="Add a component..."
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

                {/* Status Info */}
                <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
                    <p className="text-green-300 font-semibold mb-1 flex items-center gap-2">
                        <Info className="w-4 h-4" />
                        BoM Status Information
                    </p>
                    <p className="text-green-400/80 text-sm">
                        Status of BoM shows whether the BoM is active/archived based on ECOs applied. Status Field: Active/Archive
                    </p>
                </div>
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

            {/* Info Note */}
            <div className="bg-blue-500/10 border-2 border-dashed border-blue-500/30 rounded-xl p-4">
                <p className="text-blue-300 font-semibold mb-1 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Note
                </p>
                <p className="text-blue-400/80 text-sm">
                    By default land on List View. Click any BoM to edit it. Allow user to search work order based on Finished Product.
                </p>
            </div>
        </div>
    );
};

export default BoMPage;
