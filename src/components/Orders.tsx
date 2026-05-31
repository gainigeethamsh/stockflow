import React, { useState } from "react";
import { Plus, Trash2, Search, X, CheckCircle, AlertCircle, ShoppingBag, Eye, EyeOff, User, Calendar, Tag, ShieldCheck } from "lucide-react";
import { Order, Customer, Product } from "../types";

interface OrdersProps {
  orders: Order[];
  customers: Customer[];
  products: Product[];
  onCreateOrder: (orderPayload: { customer_id: number; items: { product_id: number; quantity: number }[] }) => Promise<string | null>;
  onCancelOrder: (id: number) => Promise<void>;
}

export default function Orders({ orders, customers, products, onCreateOrder, onCancelOrder }: OrdersProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState<number | null>(null);

  // New Order Form states
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");
  const [orderItems, setOrderItems] = useState<{ product_id: string; quantity: number }[]>([
    { product_id: "", quantity: 1 }
  ]);

  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // Calculate live order total based on selected values
  const calculateLiveTotal = () => {
    return orderItems.reduce((sum, item) => {
      const prodId = parseInt(item.product_id);
      const product = products.find(p => p.id === prodId);
      if (product && item.quantity > 0) {
        return sum + product.price * item.quantity;
      }
      return sum;
    }, 0);
  };

  const handleAddLineItem = () => {
    setOrderItems(prev => [...prev, { product_id: "", quantity: 1 }]);
  };

  const handleRemoveLineItem = (index: number) => {
    if (orderItems.length === 1) return; // keep at least one
    setOrderItems(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleLineItemChange = (index: number, field: string, value: string | number) => {
    setOrderItems(prev => {
      const itemsCopy = [...prev];
      if (field === "product_id") {
        itemsCopy[index].product_id = value as string;
      } else if (field === "quantity") {
        itemsCopy[index].quantity = parseInt(value as string) || 0;
      }
      return itemsCopy;
    });
  };

  const validateOrderForm = () => {
    if (!selectedCustomerId) return "Please select a customer for the order.";
    
    if (orderItems.length === 0) return "Order must contain at least one product.";

    const productIdsSet = new Set<string>();

    for (let i = 0; i < orderItems.length; i++) {
      const item = orderItems[i];
      if (!item.product_id) {
        return `Please select a product for line item #${i + 1}.`;
      }

      if (productIdsSet.has(item.product_id)) {
        return `Duplicate Product: A product cannot be selected twice in the same order. Please merge quantities or select distinct catalog items.`;
      }
      productIdsSet.add(item.product_id);

      if (item.quantity <= 0) {
        return `Quantity for line item #${i + 1} must be at least 1.`;
      }

      const product = products.find(p => p.id === parseInt(item.product_id));
      if (!product) {
        return `Product for line item #${i + 1} is invalid.`;
      }

      if (product.quantity < item.quantity) {
        return `Insufficient Stock: Product '${product.name}' only has ${product.quantity} remaining. You are trying to order ${item.quantity}.`;
      }
    }

    return null;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const validationError = validateOrderForm();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setLoading(true);

    const payload = {
      customer_id: parseInt(selectedCustomerId),
      items: orderItems.map(item => ({
        product_id: parseInt(item.product_id),
        quantity: item.quantity
      }))
    };

    try {
      const errorResponse = await onCreateOrder(payload);
      if (errorResponse) {
        setErrorMsg(errorResponse);
      } else {
        setSuccessMsg("Order processed successfully! Stock amounts have been updated.");
        setTimeout(() => {
          setIsFormOpen(false);
          // reset form fields
          setSelectedCustomerId("");
          setOrderItems([{ product_id: "", quantity: 1 }]);
          setSuccessMsg("");
        }, 1500);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred during order dispatch.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelClick = async (orderId: number) => {
    if (window.confirm(`Are you absolutely sure you want to cancel and delete Order #${orderId}? Cancelling this order will automatically return all ordered quantities back to stock.`)) {
      await onCancelOrder(orderId);
    }
  };

  // Filters orders based on: Customer Name, Email, or Order ID
  const filteredOrders = orders.filter(o => {
    const customerName = o.customer?.full_name?.toLowerCase() || "";
    const customerEmail = o.customer?.email?.toLowerCase() || "";
    const orderIdStr = o.id.toString();
    const query = searchTerm.toLowerCase();

    return customerName.includes(query) || customerEmail.includes(query) || orderIdStr.includes(query);
  });

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Order Transactions</h2>
          <p className="text-sm text-slate-500 mt-1">Create bulk orders, check item invoices, trace historical checkout logs, and cancel orders safely.</p>
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          id="btn-create-order"
          className="flex items-center justify-center space-x-2 bg-indigo-600 text-white hover:bg-indigo-700 px-5 py-2.5 rounded-xl text-sm font-semibold shadow-lg shadow-indigo-500/10 cursor-pointer transition-all duration-150"
        >
          <Plus size={18} />
          <span>New Checkout</span>
        </button>
      </div>

      {/* Constraints check and search row */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96 select-none">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search orders by customer name, email or order ID..."
            id="search-orders"
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:bg-white focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 transition-all font-medium py-2.5"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="text-xs text-slate-400 font-medium tracking-wide">
          Showing {filteredOrders.length} of {orders.length} order invoices
        </div>
      </div>

      {/* Orders List / Empty */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-16 text-center shadow-xs">
          <p className="text-slate-400 font-medium">No order histories registered. Click "New Checkout" to begin.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const isExpanded = expandedOrderId === order.id;
            const orderDate = new Date(order.created_at).toLocaleString();
            
            return (
              <div
                key={order.id}
                className={`bg-white rounded-2xl border transition-all duration-200 shadow-xs ${
                  isExpanded ? "border-indigo-200 ring-1 ring-indigo-50 bg-indigo-50/5" : "border-slate-100 hover:border-slate-200"
                }`}
              >
                {/* Order Summary Line */}
                <div className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-8 gap-3">
                    {/* Order ID Tag */}
                    <div className="flex items-center space-x-3 select-none">
                      <div className="h-10 w-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center font-bold text-slate-800 text-sm">
                        <ShoppingBag size={18} className="text-slate-500" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">Order #{order.id}</h4>
                        <span className="text-[11px] font-mono text-slate-400 flex items-center space-x-1 mt-0.5">
                          <Calendar size={11} className="mr-0.5" /> {orderDate}
                        </span>
                      </div>
                    </div>

                    {/* Customer */}
                    <div className="flex items-center space-x-2">
                      <User size={14} className="text-slate-400" />
                      <div className="text-sm">
                        <span className="font-semibold text-slate-800">{order.customer?.full_name || "Guest Account"}</span>
                        <span className="text-[11px] text-slate-405 block leading-none">{order.customer?.email}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end space-x-5 border-t sm:border-t-0 border-slate-100 pt-3 sm:pt-0">
                    {/* Invoice amount */}
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-mono">Invoice Total</span>
                      <span className="text-base font-extrabold text-slate-950 font-mono">${order.total_amount.toFixed(2)}</span>
                    </div>

                    <div className="flex items-center space-x-1.5">
                      <button
                        onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                        id={`toggle-order-items-${order.id}`}
                        className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                          isExpanded
                            ? "bg-indigo-50 border-indigo-200 text-indigo-600 hover:bg-indigo-150"
                            : "bg-white border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-50"
                        }`}
                        title={isExpanded ? "Hide items" : "Show detailed items"}
                      >
                        {isExpanded ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                      <button
                        onClick={() => handleCancelClick(order.id)}
                        id={`cancel-order-${order.id}`}
                        className="p-2 bg-white border border-slate-200 text-slate-400 hover:text-red-600 hover:bg-red-50 hover:border-red-100 rounded-lg cursor-pointer transition-colors"
                        title="Cancel Order (restocks products)"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Detailed Products Lists */}
                {isExpanded && (
                  <div className="px-5 pb-5 border-t border-slate-100 bg-slate-50/50 rounded-b-2xl">
                    <div className="mt-4 overflow-hidden rounded-xl border border-slate-200/60 bg-white overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono border-b border-slate-150">
                            <th className="p-3 pl-4">Product Ref</th>
                            <th className="p-3">Item Details</th>
                            <th className="p-3 text-right">Unit Net Price</th>
                            <th className="p-3 text-center">Qty Ordered</th>
                            <th className="p-3 pr-4 text-right">Line Subtotal</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 select-text">
                          {order.items && order.items.length > 0 ? (
                            order.items.map((item, idx) => {
                              const product = item.product || products.find(p => p.id === item.product_id);
                              const subtotal = product ? product.price * item.quantity : 0;
                              return (
                                <tr key={item.id || idx} className="text-sm">
                                  <td className="p-3 pl-4 font-mono text-xs text-slate-400">
                                    {product?.sku || `ID: #${item.product_id}`}
                                  </td>
                                  <td className="p-3 font-semibold text-slate-800">
                                    {product?.name || "Deleted Product"}
                                  </td>
                                  <td className="p-3 text-right font-mono text-slate-600 font-medium">
                                    ${product ? product.price.toFixed(2) : "0.00"}
                                  </td>
                                  <td className="p-3 text-center font-mono font-bold text-slate-800">
                                    {item.quantity}
                                  </td>
                                  <td className="p-3 pr-4 text-right font-mono font-bold text-slate-900">
                                    ${subtotal.toFixed(2)}
                                  </td>
                                </tr>
                              );
                            })
                          ) : (
                            <tr>
                              <td colSpan={5} className="p-4 text-center text-xs text-slate-400 font-medium">Order contains no item specifications.</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Form Dialog Backdrop */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-xl overflow-hidden border border-slate-100">
            {/* Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Create Order Transaction</h3>
              <button
                onClick={() => {
                  setIsFormOpen(false);
                  setErrorMsg("");
                }}
                className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleFormSubmit} className="p-6 space-y-6">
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

              {/* Step 1: Customer */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-650 uppercase tracking-wider">Select Customer Account *</label>
                <select
                  name="customer_id"
                  id="order-select-customer"
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 font-medium"
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  required
                >
                  <option value="">-- Choose registered customer profile --</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.full_name} ({c.email})
                    </option>
                  ))}
                </select>
                {customers.length === 0 && (
                  <span className="text-xs text-red-500 font-medium.">No registered customer profiles found. Go to Customers tab first to create profiles.</span>
                )}
              </div>

              {/* Step 2: Line items list */}
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="block text-xs font-bold text-slate-650 uppercase tracking-wider">Item Cart Selection *</span>
                  <button
                    type="button"
                    onClick={handleAddLineItem}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-805 flex items-center space-x-1 cursor-pointer"
                  >
                    <Plus size={14} />
                    <span>Add Item Row</span>
                  </button>
                </div>

                <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                  {orderItems.map((item, idx) => {
                    const selectedProd = products.find(p => p.id === parseInt(item.product_id));
                    const subtotal = selectedProd ? selectedProd.price * item.quantity : 0;
                    
                    return (
                      <div key={idx} className="flex flex-col sm:flex-row gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100 relative">
                        {/* Product Selection */}
                        <div className="w-full sm:flex-1">
                          <label className="block text-[10px] text-slate-400 font-bold mb-1.5 uppercase tracking-wide">Product Item *</label>
                          <select
                            className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-hidden"
                            value={item.product_id}
                            id={`order-product-select-${idx}`}
                            onChange={(e) => handleLineItemChange(idx, "product_id", e.target.value)}
                          >
                            <option value="">-- Select Product --</option>
                            {products.map((p) => (
                              <option key={p.id} value={p.id} disabled={p.quantity <= 0}>
                                {p.name} ({p.sku}) -- ${p.price.toFixed(2)} [Stock: {p.quantity}]
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Flex controls row */}
                        <div className="flex items-center justify-between gap-3 sm:gap-2.5 w-full sm:w-auto">
                          {/* Quantity ordered */}
                          <div className="w-20 shrink-0">
                            <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase tracking-wide">Qty *</label>
                            <input
                              type="number"
                              min="1"
                              className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-center focus:outline-hidden"
                              id={`order-product-qty-${idx}`}
                              value={item.quantity === 0 ? "" : item.quantity}
                              onChange={(e) => handleLineItemChange(idx, "quantity", e.target.value)}
                              required
                            />
                          </div>

                          {/* Unit Net info */}
                          <div className="text-right flex-1 sm:w-24 shrink-0">
                            <span className="block text-[10px] text-slate-400 font-bold mb-1 uppercase tracking-wide">Unit price</span>
                            <span className="text-xs font-mono font-medium text-slate-600 block py-1">
                              ${selectedProd ? selectedProd.price.toFixed(2) : "0.00"}
                            </span>
                          </div>

                          {/* Subtotal */}
                          <div className="text-right flex-1 sm:w-24 hidden sm:block shrink-0">
                            <span className="block text-[10px] text-slate-400 font-bold mb-1 uppercase tracking-wide">Subtotal</span>
                            <span className="text-xs font-mono font-bold text-slate-900 block py-1">
                              ${subtotal.toFixed(2)}
                            </span>
                          </div>

                          {/* Remove */}
                          <div className="flex items-end self-end shrink-0 select-none">
                            <button
                              type="button"
                              onClick={() => handleRemoveLineItem(idx)}
                              className="p-1 px-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg cursor-pointer h-8 border border-transparent hover:border-red-100 flex items-center justify-center transition-colors"
                            >
                              <X size={15} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Total Summary Row */}
              <div className="bg-slate-900 text-white rounded-2xl p-5 flex items-center justify-between border border-slate-800">
                <div className="flex items-center space-x-3 select-none">
                  <div className="p-2 bg-indigo-600 rounded-lg text-white">
                    <ShieldCheck size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Enforced Transaction checks</h4>
                    <span className="text-[11px] text-slate-400 mt-1 block font-mono">Stock Depletion and auto Price calculations</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">Invoice Order Total</span>
                  <div className="text-2xl font-extrabold text-indigo-400 font-mono">
                    ${calculateLiveTotal().toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Submits */}
              <div className="pt-4 border-t border-slate-150 flex items-center justify-end space-x-3.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsFormOpen(false);
                    setErrorMsg("");
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || customers.length === 0}
                  id="order-submit-form"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 text-white rounded-lg text-sm font-semibold transition shadow-md shadow-indigo-500/15 cursor-pointer"
                >
                  {loading ? "Processing..." : "Complete Checkout"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
