import React, { useState } from "react";
import { Plus, Edit3, Trash2, Search, X, CheckCircle, AlertCircle } from "lucide-react";
import { Product } from "../types";

interface ProductsProps {
  products: Product[];
  onCreateProduct: (product: Omit<Product, "id">) => Promise<boolean>;
  onUpdateProduct: (id: number, product: Partial<Product>) => Promise<boolean>;
  onDeleteProduct: (id: number) => Promise<void>;
}

export default function Products({ products, onCreateProduct, onUpdateProduct, onDeleteProduct }: ProductsProps) {
  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState("");
  
  // Create / Edit states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    price: "",
    quantity: ""
  });
  
  // Validation Messages
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // Initialize form for adding a product
  const openAddForm = () => {
    setEditingProduct(null);
    setFormData({ name: "", sku: "", price: "", quantity: "" });
    setErrorMsg("");
    setSuccessMsg("");
    setIsFormOpen(true);
  };

  // Initialize form for editing a product
  const openEditForm = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      sku: product.sku,
      price: product.price.toString(),
      quantity: product.quantity.toString()
    });
    setErrorMsg("");
    setSuccessMsg("");
    setIsFormOpen(true);
  };

  // Clean form close
  const closeForm = () => {
    setIsFormOpen(false);
    setEditingProduct(null);
    setFormData({ name: "", sku: "", price: "", quantity: "" });
    setErrorMsg("");
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    const { name, sku, price, quantity } = formData;
    if (!name.trim()) return "Product Name is required.";
    if (!sku.trim()) return "SKU code is required.";
    
    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum < 0) return "Price must be a valid non-negative number.";
    
    const qtyNum = parseInt(quantity);
    if (isNaN(qtyNum) || qtyNum < 0) return "Quantity must be a valid non-negative integer.";
    
    return null;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    const validationError = validateForm();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setLoading(true);
    const payload = {
      name: formData.name.trim(),
      sku: formData.sku.trim().toUpperCase(),
      price: parseFloat(formData.price),
      quantity: parseInt(formData.quantity)
    };

    try {
      if (editingProduct) {
        const success = await onUpdateProduct(editingProduct.id, payload);
        if (success) {
          setSuccessMsg(`Product '${payload.name}' updated successfully!`);
          setTimeout(() => {
            closeForm();
            setSuccessMsg("");
          }, 1500);
        } else {
          setErrorMsg("SKU code was taken or database rejected transaction.");
        }
      } else {
        const success = await onCreateProduct(payload);
        if (success) {
          setSuccessMsg(`Product '${payload.name}' added to inventory catalog!`);
          setTimeout(() => {
            closeForm();
            setSuccessMsg("");
          }, 1500);
        } else {
          setErrorMsg("SKU violation: A product with this SKU code already exists. Please choose a unique SKU.");
        }
      }
    } catch (e: any) {
      setErrorMsg(e.message || "An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = async (product: Product) => {
    if (window.confirm(`Are you absolutely sure you want to delete Product: "${product.name}"? This action cannot be undone.`)) {
      await onDeleteProduct(product.id);
    }
  };

  // Filter products based on search term
  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Banner and Add Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Product Registration</h2>
          <p className="text-sm text-slate-500 mt-1">Add, update, and manage core product profiles and check physical quantities.</p>
        </div>
        <button
          onClick={openAddForm}
          id="btn-add-product"
          className="flex items-center justify-center space-x-2 bg-indigo-600 text-white hover:bg-indigo-700 px-5 py-2.5 rounded-xl text-sm font-semibold shadow-lg shadow-indigo-500/10 cursor-pointer transition-all duration-150"
        >
          <Plus size={18} />
          <span>Register Product</span>
        </button>
      </div>

      {/* Control and Search row */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96 select-none">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search products by title or SKU code..."
            id="search-products"
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:bg-white focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 transition-all font-medium py-2.5"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="text-xs text-slate-400 font-medium tracking-wide">
          Showing {filteredProducts.length} of {products.length} registered products
        </div>
      </div>

      {/* Products list Table / Empty State */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-16 text-center shadow-xs">
          <p className="text-slate-400 font-medium">No products matching description. Click "Register Product" to add.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                  <th className="p-4 pl-6">ID</th>
                  <th className="p-4">SKU Code</th>
                  <th className="p-4">Product Name</th>
                  <th className="p-4 text-right">Price per Unit</th>
                  <th className="p-4 text-center">Available Stock</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((product) => {
                  const isLow = product.quantity < 5;
                  const isOut = product.quantity === 0;
                  return (
                    <tr key={product.id} className="hover:bg-slate-50/40 transition-colors">
                      <td className="p-4 pl-6 font-mono text-xs text-slate-400">{product.id}</td>
                      <td className="p-4 font-mono text-xs font-semibold text-slate-700 uppercase">{product.sku}</td>
                      <td className="p-4 text-sm font-semibold text-slate-800">{product.name}</td>
                      <td className="p-4 text-right font-mono text-sm font-semibold text-slate-900">
                        ${product.price.toFixed(2)}
                      </td>
                      <td className="p-4 text-center font-mono text-sm font-bold text-slate-800">
                        {product.quantity}
                      </td>
                      <td className="p-4 text-center">
                        {isOut ? (
                          <span className="inline-flex px-2 text-[10px] leading-5 font-bold rounded-full bg-red-100 text-red-700">Out of Stock</span>
                        ) : isLow ? (
                          <span className="inline-flex px-2 text-[10px] leading-5 font-bold rounded-full bg-amber-100 text-amber-700">Low Stock</span>
                        ) : (
                          <span className="inline-flex px-2 text-[10px] leading-5 font-bold rounded-full bg-emerald-100 text-emerald-700">Adequate</span>
                        )}
                      </td>
                      <td className="p-4 pr-6 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => openEditForm(product)}
                            id={`edit-product-${product.id}`}
                            className="p-2 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors"
                            title="Edit details"
                          >
                            <Edit3 size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(product)}
                            id={`delete-product-${product.id}`}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer transition-colors"
                            title="Delete product"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Slide-over or modal form for Add/Edit */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden border border-slate-100">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {editingProduct ? `Edit Product Details` : "Register New Product"}
              </h3>
              <button
                onClick={closeForm}
                className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              {errorMsg && (
                <div className="bg-red-50 text-red-800 text-xs font-semibold p-3.5 rounded-xl border border-red-100 flex items-start space-x-2.5">
                  <AlertCircle size={15} className="mt-0.5 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className="bg-emerald-50 text-emerald-800 text-xs font-semibold p-3.5 rounded-xl border border-emerald-100 flex items-start space-x-2.5 animate-pulse">
                  <CheckCircle size={15} className="mt-0.5 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-650 uppercase tracking-wider mb-1.5">Product Name *</label>
                <input
                  type="text"
                  name="name"
                  id="product-input-name"
                  placeholder="e.g. Mechanical Keyboard"
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 font-medium"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-650 uppercase tracking-wider mb-1.5">SKU / Item Code *</label>
                <input
                  type="text"
                  name="sku"
                  id="product-input-sku"
                  placeholder="e.g. ACC-KEY-MEC"
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 font-mono text-center uppercase font-bold"
                  value={formData.sku}
                  onChange={handleInputChange}
                  disabled={!!editingProduct} // SKU is generally immutable once initialized
                  required
                />
                {editingProduct && (
                  <span className="text-[10px] text-slate-400 font-medium mt-1 block leading-normal">SKU codes cannot be modified after registration to protect history.</span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-650 uppercase tracking-wider mb-1.5">Price (USD) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    name="price"
                    id="product-input-price"
                    placeholder="29.99"
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 font-semibold text-right"
                    value={formData.price}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-650 uppercase tracking-wider mb-1.5">In Stock Qty *</label>
                  <input
                    type="number"
                    min="0"
                    name="quantity"
                    id="product-input-quantity"
                    placeholder="100"
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 font-medium text-center"
                    value={formData.quantity}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-150 flex items-center justify-end space-x-3.5">
                <button
                  type="button"
                  onClick={closeForm}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  id="product-submit-form"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 text-white rounded-lg text-sm font-semibold transition shadow-md shadow-indigo-500/15 cursor-pointer"
                >
                  {loading ? "Processing..." : editingProduct ? "Save Changes" : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
