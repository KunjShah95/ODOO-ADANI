"use client";

import { motion } from "framer-motion";
import { ArrowRight, ArrowLeft } from "lucide-react";

interface ECOComparisonProps {
    ecoType: "Product" | "BoM";
    onClose: () => void;
}

const ECOComparison = ({ ecoType, onClose }: ECOComparisonProps) => {
    // Mock data for Product ECO
    const productComparison = {
        example: "Laptop 17",
        version1: "2",
        version2: "3",
        changes: [
            { field: "Sales Price", old: "$230", new: "$240", type: "increased" },
            { field: "Cost Price", old: "$150", new: "$170", type: "increased" },
            { field: "Attachments", old: "Schematic.pdf", new: "Schematic.pdf, Drawing.pdf", type: "added" },
        ]
    };

    // Mock data for BoM ECO
    const bomComparison = {
        example: "Laptop 17",
        version1: "2",
        version2: "3",
        components: [
            { name: "Component 1", oldQty: "1 Units", newQty: "2 Units", type: "increased" },
            { name: "Component 2", oldQty: "2 Units", newQty: "1 Units", type: "decreased" },
            { name: "Component 3", oldQty: "5 Units", newQty: "3 Units", type: "decreased" },
        ],
        operations: [
            { name: "Assembly - Line 1", oldTime: "30:00 Minutes", newTime: "10 Minutes", type: "decreased" },
            { name: "Assembly - Line 2", oldTime: "60:00 Minutes", newTime: "25 Minutes", type: "decreased" },
        ]
    };

    const data = ecoType === "Product" ? productComparison : bomComparison;

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-[#1A1F3F] rounded-2xl border border-[#2D3561] max-w-6xl w-full max-h-[90vh] overflow-y-auto"
            >
                {/* Header */}
                <div className="sticky top-0 bg-[#1A1F3F] border-b border-[#2D3561] p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-2xl font-bold text-white">
                            {ecoType === "Product" ? "Product-Base ECO Changes" : "BoM ECO Changes"}
                        </h2>
                        <motion.button
                            onClick={onClose}
                            className="px-6 py-2 bg-[#232A4A] hover:bg-[#2A3250] text-gray-300 rounded-xl font-semibold"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            Close
                        </motion.button>
                    </div>
                    <p className="text-gray-400">Example: {data.example}</p>
                </div>

                {/* Comparison Content */}
                <div className="p-6">
                    {ecoType === "Product" ? (
                        /* Product Comparison */
                        <div className="grid grid-cols-2 gap-6">
                            {/* Version 1 (Old) */}
                            <div className="bg-[#232A4A] rounded-xl border border-[#2D3561] p-6">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-xl font-bold text-white">Version {productComparison.version1}</h3>
                                    <span className="px-3 py-1 bg-gray-500/20 text-gray-400 rounded-lg text-sm font-semibold">Old</span>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-gray-400 text-sm mb-1 block">Sales Prices</label>
                                        <div className="text-white font-semibold text-lg">{productComparison.changes[0].old}</div>
                                    </div>
                                    <div>
                                        <label className="text-gray-400 text-sm mb-1 block">Cost Price</label>
                                        <div className="text-white font-semibold text-lg">{productComparison.changes[1].old}</div>
                                    </div>
                                    <div>
                                        <label className="text-gray-400 text-sm mb-1 block">Attachments</label>
                                        <div className="text-white text-sm">{productComparison.changes[2].old.split(", ").map((file, i) => (
                                            <div key={i} className="bg-[#1A1F3F] px-3 py-2 rounded-lg mb-1">{file}</div>
                                        ))}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Version 2 (New) */}
                            <div className="bg-[#232A4A] rounded-xl border border-green-500/50 p-6">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-xl font-bold text-white">Version {productComparison.version2}</h3>
                                    <span className="px-3 py-1 bg-green-500/20 text-green-300 rounded-lg text-sm font-semibold">New</span>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-gray-400 text-sm mb-1 block">Sales Prices</label>
                                        <div className="text-green-300 font-semibold text-lg">{productComparison.changes[0].new}</div>
                                    </div>
                                    <div>
                                        <label className="text-gray-400 text-sm mb-1 block">Cost Price</label>
                                        <div className="text-green-300 font-semibold text-lg">{productComparison.changes[1].new}</div>
                                    </div>
                                    <div>
                                        <label className="text-gray-400 text-sm mb-1 block">Attachments</label>
                                        <div className="text-white text-sm space-y-1">
                                            {productComparison.changes[2].new.split(", ").map((file, i) => (
                                                <div key={i} className={`px-3 py-2 rounded-lg ${i >= 1 ? 'bg-green-500/20 text-green-300' : 'bg-[#1A1F3F] text-white'}`}>
                                                    {file} {i >= 1 && <span className="text-xs">(New)</span>}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        /* BoM Comparison */
                        <div className="space-y-6">
                            {/* Components */}
                            <div className="bg-[#232A4A] rounded-xl border border-[#2D3561] p-6">
                                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                                    <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                                    Components
                                </h3>
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b border-[#2D3561]">
                                                <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Component</th>
                                                <th className="text-center py-3 px-4 text-gray-400 font-semibold text-sm">Version {bomComparison.version1} (Old)</th>
                                                <th className="text-center py-3 px-4 text-gray-400 font-semibold text-sm"></th>
                                                <th className="text-center py-3 px-4 text-gray-400 font-semibold text-sm">Version {bomComparison.version2} (New)</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {bomComparison.components.map((comp, index) => (
                                                <tr key={index} className="border-b border-[#2D3561]">
                                                    <td className="py-3 px-4 text-white font-semibold">{comp.name}</td>
                                                    <td className="py-3 px-4 text-center text-gray-300">{comp.oldQty}</td>
                                                    <td className="py-3 px-4 text-center">
                                                        <ArrowRight className={`w-5 h-5 mx-auto ${comp.type === 'increased' ? 'text-green-400' : 'text-red-400'}`} />
                                                    </td>
                                                    <td className={`py-3 px-4 text-center font-semibold ${comp.type === 'increased' ? 'text-green-300' : 'text-red-300'}`}>
                                                        {comp.newQty}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* Operations */}
                            <div className="bg-[#232A4A] rounded-xl border border-[#2D3561] p-6">
                                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                                    <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
                                    Operations
                                </h3>
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b border-[#2D3561]">
                                                <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Operation</th>
                                                <th className="text-center py-3 px-4 text-gray-400 font-semibold text-sm">Version {bomComparison.version1} (Old)</th>
                                                <th className="text-center py-3 px-4 text-gray-400 font-semibold text-sm"></th>
                                                <th className="text-center py-3 px-4 text-gray-400 font-semibold text-sm">Version {bomComparison.version2} (New)</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {bomComparison.operations.map((op, index) => (
                                                <tr key={index} className="border-b border-[#2D3561]">
                                                    <td className="py-3 px-4 text-white font-semibold">{op.name}</td>
                                                    <td className="py-3 px-4 text-center text-gray-300">{op.oldTime}</td>
                                                    <td className="py-3 px-4 text-center">
                                                        <ArrowRight className="w-5 h-5 mx-auto text-red-400" />
                                                    </td>
                                                    <td className="py-3 px-4 text-center text-red-300 font-semibold">{op.newTime}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Legend */}
                    <div className="mt-6 bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
                        <p className="text-blue-300 font-semibold mb-2">Color Legend:</p>
                        <div className="flex flex-wrap gap-4 text-sm">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 bg-green-400 rounded"></div>
                                <span className="text-gray-300">Green = Added / Increased</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 bg-red-400 rounded"></div>
                                <span className="text-gray-300">Red = Removed / Reduced</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 bg-gray-400 rounded"></div>
                                <span className="text-gray-300">Gray = Unchanged</span>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default ECOComparison;
