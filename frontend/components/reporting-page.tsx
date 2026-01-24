"use client";

import { motion } from "framer-motion";
import { BarChart3, Download, Eye, Info, FileText } from "lucide-react";
import { useState } from "react";

interface ReportingPageProps {
    role: "engineer" | "approver" | "operations" | "admin";
}

const ReportingPage = ({ role }: ReportingPageProps) => {
    const [ecos] = useState([
        { id: "XYZ", title: "Change screw type", type: "Bill of Materials", product: "Iphone 17" },
        { id: "ABC", title: "Update processor spec", type: "Product", product: "Desktop PC" },
        { id: "DEF", title: "Modify assembly process", type: "Bill of Materials", product: "Tablet 10" },
    ]);

    const handleExport = () => {
        alert("Exporting ECO Report to Excel...");
    };

    const handleViewChanges = (eco: any) => {
        alert(`Viewing changes for ECO ${eco.id}: ${eco.title}`);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Reporting</h1>
                    <p className="text-gray-400 text-sm">View and export ECO reports</p>
                </div>
                <motion.button
                    onClick={handleExport}
                    className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold rounded-xl transition-all shadow-lg shadow-green-500/30 flex items-center gap-2"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                >
                    <Download className="w-5 h-5" />
                    Export
                </motion.button>
            </div>

            {/* ECO Report Table */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#1A1F3F] rounded-2xl border-2 border-[#2D3561] overflow-hidden"
            >
                <div className="bg-[#232A4A] p-4 border-b border-[#2D3561]">
                    <div className="flex items-center gap-2 text-white font-semibold">
                        <BarChart3 className="w-5 h-5" />
                        <span>Engineering Change Orders Report</span>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-[#2D3561] bg-[#1A1F3F]">
                                <th className="text-left py-4 px-6 text-gray-300 font-semibold text-sm">ECO Title</th>
                                <th className="text-left py-4 px-6 text-gray-300 font-semibold text-sm">ECO Type</th>
                                <th className="text-left py-4 px-6 text-gray-300 font-semibold text-sm">Product Name</th>
                                <th className="text-left py-4 px-6 text-gray-300 font-semibold text-sm text-center">Changes</th>
                            </tr>
                        </thead>
                        <tbody>
                            {ecos.map((eco, index) => (
                                <motion.tr
                                    key={eco.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    className="border-b border-[#2D3561] hover:bg-[#232A4A] transition-colors"
                                >
                                    <td className="py-4 px-6 text-white font-medium">{eco.title}</td>
                                    <td className="py-4 px-6">
                                        <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${eco.type === "Product"
                                                ? "bg-purple-500/20 text-purple-300"
                                                : "bg-orange-500/20 text-orange-300"
                                            }`}>
                                            {eco.type}
                                        </span>
                                    </td>
                                    <td className="py-4 px-6 text-gray-300">{eco.product}</td>
                                    <td className="py-4 px-6 text-center">
                                        <motion.button
                                            onClick={() => handleViewChanges(eco)}
                                            className="px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 rounded-lg text-sm font-semibold border border-blue-500/30 inline-flex items-center gap-2"
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                        >
                                            <Eye className="w-4 h-4" />
                                            Changes
                                        </motion.button>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>

            {/* Note */}
            <div className="bg-blue-500/10 border-2 border-dashed border-blue-500/30 rounded-xl p-4">
                <p className="text-blue-300 font-semibold mb-1 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Note
                </p>
                <p className="text-blue-400/80 text-sm">
                    Makes on only changes clickable, and redirect to changes view made in that ECO
                </p>
            </div>
        </div>
    );
};

export default ReportingPage;
