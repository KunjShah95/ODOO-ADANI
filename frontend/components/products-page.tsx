"use client";

import { motion } from "framer-motion";
import { Package, Search, Plus, Save, Upload, FileText, File, X, Info } from "lucide-react";
import { useState, useRef } from "react";
import { useAppData } from "@/context/AppDataContext";

interface ProductsPageProps {
    role: "engineer" | "approver" | "operations" | "admin";
}



const ProductsPage = ({ role }: ProductsPageProps) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const { data, addProduct, updateProduct } = useAppData();
    const products = data.products;

    const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
    const [searchTerm, setSearchTerm] = useState("");

    // Confirmation dialog state
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<any | null>(null);

    // Editable fields state
    const [productName, setProductName] = useState("");
    const [salePrice, setSalePrice] = useState("");
    const [costPrice, setCostPrice] = useState("");
    const [version, setVersion] = useState("");
    const [attachments, setAttachments] = useState<File[]>([]);

    const filteredProducts = (role === "operations"
        ? products.filter(p => p.status === "Active")
        : products
    ).filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const handleNewProduct = () => {
        // ID is handled by backend, so we use a temporary placeholder or empty string for new
        const newProduct = {
            id: "", // Empty ID signifies new
            name: "",
            version: "1.0",
            status: "Active",
            salePrice: 0,
            costPrice: 0,
            attachments: []
        };
        setSelectedProduct(newProduct);
        setProductName("");
        setSalePrice("0");
        setCostPrice("0");
        setVersion("1.0");
        setAttachments([]);
    };

    const handleSelectProduct = (product: any) => {
        setSelectedProduct(product);
        setProductName(product.name);
        // Get prices from the latest version if available, otherwise use fallback
        const latestVersion = product.versions && product.versions.length > 0 
            ? product.versions[0] 
            : product;
        setSalePrice((latestVersion.salePrice || product.salePrice || 0).toString());
        setCostPrice((latestVersion.costPrice || product.costPrice || 0).toString());
        setVersion(product.version || "1.0");
        setAttachments(product.attachments || []);
    };

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (files) {
            const newFiles = Array.from(files);

            // Validate file types (excel, pdf, images)
            const validTypes = [
                'application/pdf',
                'application/vnd.ms-excel',
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'image/jpeg',
                'image/png',
                'image/jpg'
            ];

            const validFiles = newFiles.filter(file => validTypes.includes(file.type));

            if (validFiles.length !== newFiles.length) {
                alert("Some files were skipped. Only PDF, Excel, and Image files are allowed.");
            }

            setAttachments([...attachments, ...validFiles]);
            alert(`${validFiles.length} file(s) uploaded successfully!`);
        }
    };

    const handleRemoveAttachment = (index: number) => {
        setAttachments(attachments.filter((_, i) => i !== index));
    };

    const handleDeleteClick = (product: any) => {
        setDeleteTarget(product);
        setShowDeleteConfirm(true);
    };

    const handleConfirmDelete = async () => {
        if (deleteTarget) {
            try {
                // For now, we just clear the selection
                // Actual delete would call api.products.delete(deleteTarget.id)
                setSelectedProduct(null);
                setProductName("");
                setSalePrice("0");
                setCostPrice("0");
                setVersion("1.0");
                setAttachments([]);
                alert(`Product "${deleteTarget.name}" has been archived.`);
            } catch (err) {
                alert(`Failed to archive product: ${err instanceof Error ? err.message : 'Unknown error'}`);
            }
        }
        setShowDeleteConfirm(false);
        setDeleteTarget(null);
    };

    const handleSave = async () => {
        if (!productName.trim()) {
            alert("Product name is required!");
            return;
        }

        if (selectedProduct) {
            const productData = {
                ...selectedProduct,
                name: productName,
                salePrice: parseFloat(salePrice),
                costPrice: parseFloat(costPrice),
                version: version,
                attachments: attachments
            };

            if (selectedProduct.id) {
                // Update
                try {
                    await updateProduct(productData);
                    alert(`Product "${productName}" updated successfully!`);
                } catch (err) {
                    alert(`Failed to update product: ${err instanceof Error ? err.message : 'Unknown error'}`);
                }
            } else {
                // Create
                try {
                    await addProduct(productData);
                    alert(`New product "${productName}" created successfully!`);
                    // Reset form after successful creation
                    setSelectedProduct(null);
                    setProductName("");
                    setSalePrice("0");
                    setCostPrice("0");
                    setVersion("1.0");
                    setAttachments([]);
                } catch (err) {
                    alert(`Failed to create product: ${err instanceof Error ? err.message : 'Unknown error'}`);
                }
            }
        }
    };

    const formatFileSize = (bytes: number) => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    const getFileIcon = (file: File) => {
        if (file.type.includes('pdf')) return '📄';
        if (file.type.includes('excel') || file.type.includes('spreadsheet')) return '📊';
        if (file.type.includes('image')) return '🖼️';
        return '📎';
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Products</h1>
                    <p className="text-gray-400 text-sm">Manage product catalog and specifications</p>
                </div>
                {(role === "engineer" || role === "admin") && (
                    <motion.button
                        onClick={handleNewProduct}
                        className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold rounded-xl transition-all shadow-lg shadow-blue-500/30 flex items-center gap-2"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <Plus className="w-5 h-5" />
                        New
                    </motion.button>
                )}
            </div>

            {/* Products List Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#1A1F3F] rounded-2xl border-2 border-[#2D3561] overflow-hidden"
            >
                <div className="bg-[#232A4A] p-4 border-b border-[#2D3561] flex items-center justify-between">
                    <div className="flex items-center gap-2 text-white font-semibold">
                        <Package className="w-5 h-5" />
                        <span>Products ({filteredProducts.length})</span>
                    </div>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search products..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 pr-4 py-2 bg-[#1A1F3F] border border-[#2D3561] rounded-lg text-white text-sm placeholder-gray-500 focus:border-blue-500 focus:outline-none w-64"
                        />
                    </div>
                </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-[#2D3561] bg-[#1A1F3F]">
                                    <th className="text-left py-4 px-6 text-gray-300 font-semibold text-sm">Product Name</th>
                                    <th className="text-left py-4 px-6 text-gray-300 font-semibold text-sm">Version</th>
                                    <th className="text-left py-4 px-6 text-gray-300 font-semibold text-sm">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredProducts.length === 0 ? (
                                    <tr>
                                        <td colSpan={3} className="py-12 px-6 text-center">
                                            <div className="flex flex-col items-center justify-center text-gray-400">
                                                <Package className="w-12 h-12 mb-4 opacity-50" />
                                                <p className="text-lg font-medium mb-2">No products found</p>
                                                <p className="text-sm mb-4">
                                                    {searchTerm ? "Try adjusting your search terms" : "Get started by creating your first product"}
                                                </p>
                                                {role === "engineer" || role === "admin" ? (
                                                    <motion.button
                                                        onClick={handleNewProduct}
                                                        className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg flex items-center gap-2"
                                                        whileHover={{ scale: 1.05 }}
                                                        whileTap={{ scale: 0.95 }}
                                                    >
                                                        <Plus className="w-4 h-4" />
                                                        Create Product
                                                    </motion.button>
                                                ) : null}
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredProducts.map((product, index) => (
                                        <motion.tr
                                            key={product.id}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                            onClick={() => handleSelectProduct(product)}
                                            className={`border-b border-[#2D3561] hover:bg-[#232A4A] transition-colors cursor-pointer ${selectedProduct?.id === product.id ? "bg-[#232A4A]" : ""
                                                }`}
                                        >
                                            <td className="py-4 px-6 text-white font-medium">{product.name}</td>
                                            <td className="py-4 px-6 text-gray-300">{product.version}</td>
                                            <td className="py-4 px-6">
                                                <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${product.status === "Active"
                                                    ? "bg-green-500/20 text-green-300 border border-green-500/30"
                                                    : "bg-gray-500/20 text-gray-400 border border-gray-500/30"
                                                    }`}>
                                                    {product.status}
                                                </span>
                                            </td>
                                        </motion.tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
            </motion.div>

            {/* Editable Product Detail Form */}
            {selectedProduct && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-[#1A1F3F] rounded-2xl border-2 border-[#2D3561] p-6"
                >
                    <div className="flex items-center justify-between border-b border-[#2D3561] pb-4 mb-6">
                        <h3 className="text-white font-bold text-lg">Product Details</h3>
                        <motion.button
                            onClick={handleSave}
                            className="px-6 py-2 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg flex items-center gap-2"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <Save className="w-4 h-4" />
                            Save Product
                        </motion.button>
                    </div>

                    {/* Product Name */}
                    <div className="mb-6">
                        <label className="block text-gray-400 text-sm mb-2">Product Name * (Max 255 characters)</label>
                        <input
                            type="text"
                            value={productName}
                            onChange={(e) => setProductName(e.target.value)}
                            placeholder="Enter product name"
                            maxLength={255}
                            className="w-full bg-[#232A4A] rounded-lg p-3 border border-[#2D3561] text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        {/* Sales Price */}
                        <div>
                            <label className="block text-gray-400 text-sm mb-2">Sales Price ($) * (Monetary Field)</label>
                            <input
                                type="number"
                                value={salePrice}
                                onChange={(e) => setSalePrice(e.target.value)}
                                placeholder="0.00"
                                min="0"
                                step="0.01"
                                className="w-full bg-[#232A4A] rounded-lg p-3 border border-[#2D3561] text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
                            />
                        </div>

                        {/* Cost Price */}
                        <div>
                            <label className="block text-gray-400 text-sm mb-2">Cost Price ($) * (Monetary Field)</label>
                            <input
                                type="number"
                                value={costPrice}
                                onChange={(e) => setCostPrice(e.target.value)}
                                placeholder="0.00"
                                min="0"
                                step="0.01"
                                className="w-full bg-[#232A4A] rounded-lg p-3 border border-[#2D3561] text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
                            />
                        </div>
                    </div>

                    {/* Attachments */}
                    <div className="mb-6">
                        <label className="block text-gray-400 text-sm mb-2">Attachments (Excel, PDF, Images)</label>

                        {/* Upload Button */}
                        <div className="flex items-center gap-3 mb-3">
                            <input
                                ref={fileInputRef}
                                type="file"
                                multiple
                                accept=".pdf,.xlsx,.xls,.jpg,.jpeg,.png"
                                onChange={handleFileUpload}
                                className="hidden"
                            />
                            <motion.button
                                onClick={() => fileInputRef.current?.click()}
                                className="px-6 py-3 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg font-semibold border border-red-500/30 flex items-center gap-2"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <Upload className="w-4 h-4" />
                                Upload Files
                            </motion.button>
                            <span className="text-gray-400 text-sm">{attachments.length} file(s) attached</span>
                        </div>

                        {/* Attachments List */}
                        {attachments.length > 0 && (
                            <div className="bg-[#232A4A] rounded-lg border border-[#2D3561] p-3 space-y-2">
                                {attachments.map((file, index) => (
                                    <div key={index} className="flex items-center justify-between bg-[#1A1F3F] rounded-lg p-3">
                                        <div className="flex items-center gap-3">
                                            <span className="text-2xl">{getFileIcon(file)}</span>
                                            <div>
                                                <p className="text-white text-sm font-medium">{file.name}</p>
                                                <p className="text-gray-400 text-xs">{formatFileSize(file.size)}</p>
                                            </div>
                                        </div>
                                        <motion.button
                                            onClick={() => handleRemoveAttachment(index)}
                                            className="p-1 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded"
                                            whileHover={{ scale: 1.1 }}
                                            whileTap={{ scale: 0.9 }}
                                        >
                                            <X className="w-4 h-4" />
                                        </motion.button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Version */}
                    <div className="mb-6">
                        <label className="block text-gray-400 text-sm mb-2">Version (Numeric Field - Read Only)</label>
                        <input
                            type="text"
                            value={version}
                            readOnly
                            className="w-full bg-[#232A4A] rounded-lg p-3 border border-[#2D3561] text-gray-500 cursor-not-allowed"
                        />
                        <p className="text-gray-500 text-xs mt-1 flex items-center gap-1">
                            <Info className="w-3 h-3" />
                            Version field should only update if product ECO is done
                        </p>
                    </div>
                </motion.div>
            )}

            {/* Status Info */}
            {role === "operations" && (
                <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
                    <p className="text-green-300 font-semibold mb-1 flex items-center gap-2">
                        <Info className="w-4 h-4" />
                        Product Status Information
                    </p>
                            <p className="text-green-400/80 text-sm">
                                Status of Product shows whether the product is active/archived based on ECOs applied. Status Field: Active/Archive
                            </p>
                        </div>
                    )}

            {/* Delete Confirmation Dialog */}
            {showDeleteConfirm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-[#1A1F3F] rounded-2xl border-2 border-red-500/50 p-6 max-w-md w-full mx-4"
                    >
                        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                            <X className="w-6 h-6 text-red-400" />
                            Confirm Archive
                        </h3>
                        <p className="text-gray-300 mb-6">
                            Are you sure you want to archive <span className="text-white font-semibold">{deleteTarget?.name}</span>?
                            This will mark the product as archived and it won't appear in active lists.
                        </p>
                        <div className="flex gap-4 justify-end">
                            <motion.button
                                onClick={() => setShowDeleteConfirm(false)}
                                className="px-4 py-2 bg-gray-500/20 hover:bg-gray-500/30 text-gray-300 rounded-lg font-semibold"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                Cancel
                            </motion.button>
                            <motion.button
                                onClick={handleConfirmDelete}
                                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-semibold flex items-center gap-2"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <X className="w-4 h-4" />
                                Archive Product
                            </motion.button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default ProductsPage;
