"use client";

import { motion } from "framer-motion";
import { FileEdit, Plus, X, Calendar } from "lucide-react";
import { useState } from "react";

interface CreateECOProps {
    role: "engineer" | "approver" | "operations" | "admin";
    onClose: () => void;
    onSave: (eco: any) => void;
    initialData?: any;
}

import { useAppData } from "@/context/AppDataContext";

const CreateECO = ({ role, onClose, onSave, initialData }: CreateECOProps) => {
    const { data } = useAppData();
    const products = data.products;
    const boms = data.boms;

    const [ecoType, setEcoType] = useState<"Product" | "BoM">(initialData?.type === "BoM" ? "BoM" : "Product");
    const [formData, setFormData] = useState({
        title: initialData?.title || "",
        product: initialData?.product || "",
        bom: initialData?.bom || "",
        updateVersion: initialData?.createNewVersion || false,
        effectiveDate: initialData?.effectiveDate || "",
    });

    // Only Engineer and Admin can create ECOs
    if (role !== "engineer" && role !== "admin") {
        return (
            <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-[#1A1F3F] rounded-2xl p-8 max-w-md border border-[#2D3561]"
                >
                    <h2 className="text-2xl font-bold text-white mb-4">Access Denied</h2>
                    <p className="text-gray-400 mb-6">Only Engineering and Admin roles can create ECOs.</p>
                    <motion.button
                        onClick={onClose}
                        className="w-full px-6 py-3 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-xl font-semibold"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        Close
                    </motion.button>
                </motion.div>
            </div>
        );
    }

    const handleSubmit = () => {
        // Create or Update ECO
        const ecoData = {
            ...initialData,
            ...formData,
            type: ecoType,
            status: initialData?.status || "Draft",
            createdBy: initialData?.createdBy || role,
            createdAt: initialData?.createdAt || new Date().toISOString(),
        };
        onSave(ecoData);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-[#1A1F3F] rounded-2xl border border-[#2D3561] max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
                {/* Header */}
                <div className="sticky top-0 bg-[#1A1F3F] border-b border-[#2D3561] p-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                            <FileEdit className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-white">{initialData ? "Edit ECO" : "Create New ECO"}</h2>
                            <p className="text-gray-400 text-sm">Engineering Change Order</p>
                        </div>
                    </div>
                    <motion.button
                        onClick={onClose}
                        className="w-10 h-10 bg-[#232A4A] hover:bg-[#2A3250] rounded-xl flex items-center justify-center text-gray-400 hover:text-white"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <X className="w-5 h-5" />
                    </motion.button>
                </div>

                {/* Form */}
                <div className="p-6 space-y-6">
                    {/* ECO Type Selection */}
                    <div>
                        <label className="block text-gray-300 font-semibold mb-3">ECO Type *</label>
                        <div className="grid grid-cols-2 gap-4">
                            <motion.button
                                onClick={() => setEcoType("Product")}
                                className={`p-4 rounded-xl border-2 transition-all ${ecoType === "Product"
                                    ? "border-purple-500 bg-purple-500/20"
                                    : "border-[#2D3561] bg-[#232A4A] hover:border-purple-500/50"
                                    }`}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                <div className="text-center">
                                    <div className="text-lg font-bold text-white mb-1">Product</div>
                                    <div className="text-xs text-gray-400">Change product details</div>
                                </div>
                            </motion.button>
                            <motion.button
                                onClick={() => setEcoType("BoM")}
                                className={`p-4 rounded-xl border-2 transition-all ${ecoType === "BoM"
                                    ? "border-orange-500 bg-orange-500/20"
                                    : "border-[#2D3561] bg-[#232A4A] hover:border-orange-500/50"
                                    }`}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                <div className="text-center">
                                    <div className="text-lg font-bold text-white mb-1">Bill of Materials</div>
                                    <div className="text-xs text-gray-400">Change BoM structure</div>
                                </div>
                            </motion.button>
                        </div>
                    </div>

                    {/* Title */}
                    <div>
                        <label className="block text-gray-300 font-semibold mb-2">Title *</label>
                        <input
                            type="text"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            placeholder="Enter ECO title"
                            className="w-full px-4 py-3 bg-[#232A4A] border border-[#2D3561] rounded-xl text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none transition-colors"
                        />
                    </div>

                    {/* Product Selection */}
                    <div>
                        <label className="block text-gray-300 font-semibold mb-2">Product *</label>
                        <select
                            value={formData.product}
                            onChange={(e) => setFormData({ ...formData, product: e.target.value })}
                            className="w-full px-4 py-3 bg-[#232A4A] border border-[#2D3561] rounded-xl text-white focus:border-blue-500 focus:outline-none transition-colors"
                        >
                            <option value="">Select a product</option>
                            {products.map(p => (
                                <option key={p.id} value={p.name}>
                                    {p.name} (v{p.version})
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* BoM Selection (conditional) */}
                    {ecoType === "BoM" && (
                        <div>
                            <label className="block text-gray-300 font-semibold mb-2">Bill of Materials</label>
                            <select
                                value={formData.bom}
                                onChange={(e) => setFormData({ ...formData, bom: e.target.value })}
                                className="w-full px-4 py-3 bg-[#232A4A] border border-[#2D3561] rounded-xl text-white focus:border-blue-500 focus:outline-none transition-colors"
                            >
                                <option value="">Select BoM</option>
                                {boms.map(b => (
                                    <option key={b.id} value={b.reference}>
                                        {b.linkedProduct} - {b.reference}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Version Update Checkbox */}
                    <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={formData.updateVersion}
                                onChange={(e) => setFormData({ ...formData, updateVersion: e.target.checked })}
                                className="w-5 h-5 rounded bg-[#232A4A] border-2 border-blue-500 checked:bg-blue-500 focus:ring-2 focus:ring-blue-500/50"
                            />
                            <div>
                                <span className="text-blue-300 font-semibold">Create New Version</span>
                                <p className="text-blue-400/80 text-sm">Update {ecoType === "Product" ? "product" : "BoM"} version on approval</p>
                            </div>
                        </label>
                    </div>

                    {/* Effective Date */}
                    <div>
                        <label className="block text-gray-300 font-semibold mb-2">Effective Date</label>
                        <div className="relative">
                            <input
                                type="date"
                                value={formData.effectiveDate}
                                onChange={(e) => setFormData({ ...formData, effectiveDate: e.target.value })}
                                className="w-full px-4 py-3 bg-[#232A4A] border border-[#2D3561] rounded-xl text-white focus:border-blue-500 focus:outline-none transition-colors"
                            />
                            <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                        </div>
                    </div>

                    {/* Info Box */}
                    <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
                        <p className="text-yellow-300 font-semibold mb-1">Draft Status</p>
                        <p className="text-yellow-400/80 text-sm">ECO will be created in Draft state. You can edit changes before submitting for approval.</p>
                    </div>
                </div>

                {/* Footer */}
                <div className="sticky bottom-0 bg-[#1A1F3F] border-t border-[#2D3561] p-6 flex items-center gap-4">
                    <motion.button
                        onClick={onClose}
                        className="flex-1 px-6 py-3 bg-[#232A4A] hover:bg-[#2A3250] text-gray-300 rounded-xl font-semibold transition-all"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        Cancel
                    </motion.button>
                    <motion.button
                        onClick={handleSubmit}
                        disabled={!formData.title || !formData.product}
                        className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/30"
                        whileHover={{ scale: formData.title && formData.product ? 1.02 : 1 }}
                        whileTap={{ scale: formData.title && formData.product ? 0.98 : 1 }}
                    >
                        {initialData ? "Save Changes" : "Create ECO (Draft)"}
                    </motion.button>
                </div>
            </motion.div>
        </div>
    );
};

export default CreateECO;
