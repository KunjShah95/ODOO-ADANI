"use client";

import { motion } from "framer-motion";
import { Search, Plus, Filter, Eye, Check, X } from "lucide-react";
import { useState } from "react";
import CreateECO from "@/components/create-eco";
import ECOComparison from "@/components/eco-comparison";

interface ECOListProps {
    role: "engineer" | "approver" | "operations" | "admin";
    onCreateECO: () => void;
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

export const ECOList = ({ role, onCreateECO }: ECOListProps) => {
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showComparison, setShowComparison] = useState<{ show: boolean; type: "Product" | "BoM" } | null>(null);

    // State for ECOs - this will persist in the component
    const [ecos, setEcos] = useState<ECO[]>([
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
    ]);

    // Role-based filtering
    const getFilteredECOs = () => {
        let filtered = ecos;

        if (role === "engineer") {
            filtered = filtered.filter(eco => eco.createdBy === role);
        } else if (role === "approver") {
            filtered = filtered.filter(eco => eco.status === "Pending");
        } else if (role === "operations") {
            filtered = filtered; // View-only access to all
        }

        if (statusFilter !== "all") {
            filtered = filtered.filter(eco => eco.status.toLowerCase() === statusFilter);
        }

        if (searchTerm) {
            filtered = filtered.filter(
                eco =>
                    eco.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    eco.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    eco.product.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        return filtered;
    };

    const filteredEcos = getFilteredECOs();

    const handleApprove = (ecoId: string) => {
        setEcos(ecos.map(eco =>
            eco.id === ecoId ? { ...eco, status: "Approved" } : eco
        ));
        alert(`ECO ${ecoId} approved!`);
    };

    const handleReject = (ecoId: string) => {
        setEcos(ecos.map(eco =>
            eco.id === ecoId ? { ...eco, status: "Rejected" } : eco
        ));
        alert(`ECO ${ecoId} rejected!`);
    };

    const handleSaveECO = (newEco: any) => {
        // Generate a unique ID
        const newId = `ECO-${Date.now().toString().slice(-4)}`;

        const ecoToAdd: ECO = {
            id: newId,
            title: newEco.title,
            type: newEco.type,
            product: newEco.product,
            bom: newEco.bom,
            status: "Draft",
            createdBy: role,
            date: new Date().toISOString().split('T')[0],
            changes: 0,
            effectiveDate: newEco.effectiveDate,
            createNewVersion: newEco.createNewVersion
        };

        setEcos([ecoToAdd, ...ecos]);
        setShowCreateModal(false);

        alert(`ECO created successfully!\nID: ${newId}\nTitle: ${newEco.title}\nType: ${newEco.type}\nProduct: ${newEco.product}`);
    };

    const canCreateECO = role === "engineer" || role === "admin";
    const canApprove = role === "approver";

    return (
        <>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-white mb-2">Engineering Change Orders</h1>
                        <p className="text-gray-400">
                            {role === "engineer" && "Your ECOs"}
                            {role === "approver" && "Pending ECOs for approval"}
                            {role === "operations" && "All ECOs (View Only)"}
                            {role === "admin" && "All ECOs (Full Access)"}
                        </p>
                    </div>
                    {canCreateECO && (
                        <motion.button
                            onClick={() => setShowCreateModal(true)}
                            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold rounded-xl transition-all shadow-lg shadow-blue-500/30 flex items-center gap-2"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <Plus className="w-5 h-5" />
                            Create ECO
                        </motion.button>
                    )}
                </div>

                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search ECOs..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-[#1A1F3F] border border-[#2D3561] rounded-xl text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none transition-colors"
                        />
                    </div>

                    <div className="relative">
                        <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="pl-12 pr-8 py-3 bg-[#1A1F3F] border border-[#2D3561] rounded-xl text-white focus:border-blue-500 focus:outline-none transition-colors appearance-none cursor-pointer"
                        >
                            <option value="all">All Status</option>
                            <option value="draft">Draft</option>
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                        </select>
                    </div>
                </div>

                {/* ECO Table */}
                <div className="bg-[#1A1F3F] rounded-2xl border border-[#2D3561] overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-[#2D3561] bg-[#141829]">
                                    <th className="text-left py-4 px-6 text-gray-300 font-semibold text-sm">ECO ID</th>
                                    <th className="text-left py-4 px-6 text-gray-300 font-semibold text-sm">Title</th>
                                    <th className="text-left py-4 px-6 text-gray-300 font-semibold text-sm">Type</th>
                                    <th className="text-left py-4 px-6 text-gray-300 font-semibold text-sm">Product</th>
                                    <th className="text-left py-4 px-6 text-gray-300 font-semibold text-sm">Status</th>
                                    <th className="text-left py-4 px-6 text-gray-300 font-semibold text-sm">Date</th>
                                    {canApprove && <th className="text-left py-4 px-6 text-gray-300 font-semibold text-sm">Actions</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {filteredEcos.length === 0 ? (
                                    <tr>
                                        <td colSpan={canApprove ? 7 : 6} className="py-12 text-center text-gray-400">
                                            No ECOs found
                                        </td>
                                    </tr>
                                ) : (
                                    filteredEcos.map((eco, index) => (
                                        <motion.tr
                                            key={eco.id}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                            className="border-b border-[#2D3561] hover:bg-[#1E2442] transition-colors"
                                        >
                                            <td className="py-4 px-6">
                                                <span className="text-blue-400 font-bold font-mono hover:text-blue-300 hover:underline cursor-pointer transition-all">{eco.id}</span>
                                            </td>
                                            <td className="py-4 px-6 text-white font-semibold">{eco.title}</td>
                                            <td className="py-4 px-6">
                                                <span className={`px-3 py-1.5 rounded-md text-xs font-bold ${eco.type === "Product" ? "bg-purple-500/20 text-purple-300" : "bg-orange-500/20 text-orange-400"
                                                    }`}>
                                                    {eco.type === "BoM" ? "Bill of Materials" : eco.type}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6 text-gray-300">{eco.product}</td>
                                            <td className="py-4 px-6">
                                                <span className={`px-3 py-1.5 rounded-md text-xs font-bold ${eco.status === "Approved" ? "bg-green-500/20 text-green-400" :
                                                    eco.status === "Pending" ? "bg-yellow-500/20 text-yellow-400" :
                                                        eco.status === "Draft" ? "bg-gray-600/20 text-gray-400" :
                                                            "bg-red-500/20 text-red-400"
                                                    }`}>
                                                    {eco.status}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6 text-gray-500 font-mono text-sm">{eco.date}</td>
                                            {canApprove && (
                                                <td className="py-4 px-6">
                                                    <div className="flex items-center gap-2">
                                                        <motion.button
                                                            onClick={() => handleApprove(eco.id)}
                                                            className="px-3 py-1.5 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg text-sm font-semibold flex items-center gap-1 transition-all"
                                                            whileHover={{ scale: 1.05 }}
                                                            whileTap={{ scale: 0.95 }}
                                                        >
                                                            <Check className="w-4 h-4" />
                                                            Approve
                                                        </motion.button>
                                                        <motion.button
                                                            onClick={() => handleReject(eco.id)}
                                                            className="px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm font-semibold flex items-center gap-1 transition-all"
                                                            whileHover={{ scale: 1.05 }}
                                                            whileTap={{ scale: 0.95 }}
                                                        >
                                                            <X className="w-4 h-4" />
                                                            Reject
                                                        </motion.button>
                                                    </div>
                                                </td>
                                            )}
                                        </motion.tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Info Box for Operations */}
                {role === "operations" && (
                    <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
                        <p className="text-blue-300 font-semibold mb-1">View-Only Access</p>
                        <p className="text-blue-400/80 text-sm">
                            You can view ECOs but cannot create, edit, or approve them.
                        </p>
                    </div>
                )}
            </div>

            {/* Create ECO Modal */}
            {showCreateModal && (
                <CreateECO
                    role={role}
                    onClose={() => setShowCreateModal(false)}
                    onSave={handleSaveECO}
                />
            )}

            {/* ECO Comparison Modal */}
            {showComparison && (
                <ECOComparison
                    ecoType={showComparison.type}
                    onClose={() => setShowComparison(null)}
                />
            )}
        </>
    );
};

export default ECOList;
