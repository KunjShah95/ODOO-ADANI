"use client";

import { motion } from "framer-motion";
import { Settings, Shield, Plus, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import { useAppData } from "@/context/AppDataContext";

interface SettingsPageProps {
    role: "engineer" | "approver" | "operations" | "admin";
}

const SettingsPage = ({ role }: SettingsPageProps) => {
    const { data, addStage, removeStage } = useAppData();
    const stages = data.stages;

    const [newStageName, setNewStageName] = useState("");
    const [newStageDescription, setNewStageDescription] = useState("");
    const [selectedUser, setSelectedUser] = useState("");
    const [approvalCategory, setApprovalCategory] = useState("");

    if (role !== "admin") {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center"
                >
                    <div className="w-24 h-24 bg-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 border-2 border-red-500/30">
                        <Shield className="w-12 h-12 text-red-400" />
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-3">Access Denied</h2>
                    <p className="text-gray-400 text-lg">This page is only accessible to administrators.</p>
                </motion.div>
            </div>
        );
    }

    const handleAddStage = () => {
        if (newStageName.trim()) {
            const nextSequence = stages.length > 0 ? Math.max(...stages.map(s => s.sequence)) + 1 : 0;
            addStage({
                name: newStageName.trim(),
                sequence: nextSequence,
                description: newStageDescription.trim() || undefined
            });
            setNewStageName("");
            setNewStageDescription("");
        }
    };

    const handleRemoveStage = (stageId: string) => {
        removeStage(stageId);
    };

    const handleSaveApproval = () => {
        if (selectedUser && approvalCategory) {
            alert(`Approval saved!\nUser: ${selectedUser}\nCategory: ${approvalCategory}`);
        } else {
            alert("Please select both user and approval category");
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center">
                        <Settings className="w-6 h-6 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-white">Settings</h1>
                </div>
                <p className="text-gray-400 ml-15">Administrator configuration panel</p>
            </div>

            {/* ECO Stages Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#1A1F3F] rounded-2xl border-2 border-[#2D3561] overflow-hidden"
            >
                <div className="bg-[#232A4A] p-4 border-b border-[#2D3561]">
                    <h2 className="text-white font-semibold">ECO Stages</h2>
                </div>

                <div className="p-6">
                    {/* Stages List */}
                    <div className="space-y-2 mb-4">
                        {stages.length === 0 ? (
                            <p className="text-gray-400 text-center py-4">No stages configured</p>
                        ) : (
                            stages.map((stage) => (
                                <div key={stage.id} className="flex items-center justify-between bg-[#232A4A] rounded-lg p-3 border border-[#2D3561]">
                                    <div>
                                        <span className="text-white font-medium">{stage.name}</span>
                                        {stage.description && (
                                            <p className="text-gray-400 text-sm">{stage.description}</p>
                                        )}
                                    </div>
                                    <motion.button
                                        onClick={() => handleRemoveStage(stage.id)}
                                        className="p-1 text-red-400 hover:text-red-300"
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </motion.button>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Add New Stage */}
                    <div className="space-y-3">
                        <input
                            type="text"
                            value={newStageName}
                            onChange={(e) => setNewStageName(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleAddStage()}
                            placeholder="Enter new stage name..."
                            className="w-full bg-[#232A4A] rounded-lg p-3 border border-[#2D3561] text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
                        />
                        <input
                            type="text"
                            value={newStageDescription}
                            onChange={(e) => setNewStageDescription(e.target.value)}
                            placeholder="Stage description (optional)..."
                            className="w-full bg-[#232A4A] rounded-lg p-3 border border-[#2D3561] text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
                        />
                        <motion.button
                            onClick={handleAddStage}
                            disabled={!newStageName.trim()}
                            className="w-full px-6 py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-600 text-white font-semibold rounded-lg flex items-center justify-center gap-2"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <Plus className="w-4 h-4" />
                            Add Stage
                        </motion.button>
                    </div>
                </div>
            </motion.div>

            {/* Approval Configuration */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-[#1A1F3F] rounded-2xl border-2 border-[#2D3561] p-6"
            >
                <h3 className="text-white font-bold text-lg mb-6">Approval Configuration</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    {/* User Selection */}
                    <div>
                        <label className="block text-gray-400 text-sm mb-2">User *</label>
                        <select
                            value={selectedUser}
                            onChange={(e) => setSelectedUser(e.target.value)}
                            className="w-full bg-[#232A4A] rounded-lg p-3 border border-[#2D3561] text-white focus:border-blue-500 focus:outline-none"
                        >
                            <option value="">Select user from user table</option>
                            <option value="john.doe">John Doe (Engineer)</option>
                            <option value="jane.smith">Jane Smith (Approver)</option>
                            <option value="bob.wilson">Bob Wilson (Manager)</option>
                            <option value="alice.brown">Alice Brown (Director)</option>
                        </select>
                    </div>

                    {/* Approval Category */}
                    <div>
                        <label className="block text-gray-400 text-sm mb-2">Approval Category *</label>
                        <select
                            value={approvalCategory}
                            onChange={(e) => setApprovalCategory(e.target.value)}
                            className="w-full bg-[#232A4A] rounded-lg p-3 border border-[#2D3561] text-white focus:border-blue-500 focus:outline-none"
                        >
                            <option value="">Select category</option>
                            <option value="required">Required</option>
                            <option value="optional">Optional</option>
                        </select>
                    </div>
                </div>

                {/* Save Button */}
                <div className="flex justify-end">
                    <motion.button
                        onClick={handleSaveApproval}
                        className="px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-xl transition-all shadow-lg shadow-green-500/30 flex items-center gap-2"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <Save className="w-4 h-4" />
                        Save Configuration
                    </motion.button>
                </div>
            </motion.div>
        </div>
    );
};

export default SettingsPage;
