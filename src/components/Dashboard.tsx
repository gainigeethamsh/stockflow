import { useState } from "react";
import { motion } from "motion/react";
import { Package, Users, ShoppingCart, AlertTriangle, ArrowUpRight, TrendingUp } from "lucide-react";
import { DashboardStats, Product } from "../types";

interface DashboardProps {
  stats: DashboardStats;
  onQuickRestock: (productId: number, addQuantity: number) => Promise<void>;
  setCurrentTab: (tab: string) => void;
}

export default function Dashboard({ stats, onQuickRestock, setCurrentTab }: DashboardProps) {
  const [restockAmounts, setRestockAmounts] = useState<{ [key: number]: number }>({});
  const [loadingId, setLoadingId] = useState<number | null>(null);

  const handleRestockSubmit = async (productId: number) => {
    const amount = restockAmounts[productId] || 0;
    if (amount <= 0) return;

    setLoadingId(productId);
    try {
      await onQuickRestock(productId, amount);
      setRestockAmounts(prev => ({ ...prev, [productId]: 0 }));
    } finally {
      setLoadingId(null);
    }
  };

  const statCards = [
    {
      title: "Total Catalog Items",
      value: stats.total_products,
      desc: "+12% dynamic growth",
      trend: "+12%",
      trendColor: "text-green-500",
      tab: "products",
      ringClass: "border-slate-200"
    },
    {
      title: "Registered Customers",
      value: stats.total_customers,
      desc: "+5.2% active clients",
      trend: "+5.2%",
      trendColor: "text-green-500",
      tab: "customers",
      ringClass: "border-slate-200"
    },
    {
      title: "Completed Orders",
      value: stats.total_orders,
      desc: "Monthly billing pipeline",
      trend: "Monthly",
      trendColor: "text-indigo-500",
      tab: "orders",
      ringClass: "border-slate-200"
    },
    {
      title: "Low Stock Warning",
      value: stats.low_stock_count,
      desc: stats.low_stock_count > 0 ? "Needs attention" : "Excellent count",
      trend: stats.low_stock_count > 0 ? "Critical" : "Good",
      trendColor: stats.low_stock_count > 0 ? "text-rose-500" : "text-emerald-500",
      tab: "products",
      ringClass: stats.low_stock_count > 0 ? "border-rose-100 ring-4 ring-rose-100/50" : "border-slate-200",
      isWarning: stats.low_stock_count > 0
    }
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-slate-900 font-sans">Operations Control Room</h2>
          <p className="text-sm text-slate-500 mt-1">Real-time status indicators, stock balance tracking, and automated fulfillments.</p>
        </div>
        <div className="flex items-center space-x-2 bg-green-50 text-green-700 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-green-200/50 animate-pulse">
          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
          <span>API Online</span>
        </div>
      </div>

      {/* Stats Cards Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, idx) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.05 }}
            className={`bg-white p-5 rounded-xl border shadow-xs flex flex-col justify-between cursor-pointer group hover:shadow-md transition-all duration-250 ${card.ringClass}`}
            onClick={() => setCurrentTab(card.tab)}
          >
            <span className={`text-[11px] font-bold uppercase tracking-wider mb-2 block ${card.isWarning ? "text-rose-500" : "text-slate-500"}`}>
              {card.title}
            </span>
            <div className="flex items-end justify-between">
              <span className={`text-3xl font-extrabold tracking-tight ${card.isWarning ? "text-rose-600" : "text-slate-900"}`}>
                {card.value}
              </span>
              <span className={`text-sm font-semibold ${card.trendColor}`}>{card.trend}</span>
            </div>
            <span className="text-[10px] text-slate-400 mt-1.5 block italic">{card.desc}</span>
          </motion.div>
        ))}
      </div>

      {/* Main Grid: Critical Warnings & Systems summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Critical Low Stock Alert Pane */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-xs flex flex-col overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="bg-amber-100 text-amber-800 p-1.5 rounded-lg">
                <AlertTriangle size={18} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Low Stock Registry</h3>
                <p className="text-xs text-slate-400">Products currently below target safety thresholds (threshold: 5 units)</p>
              </div>
            </div>
            <span className="text-xs font-mono px-2.5 py-1 bg-amber-50 text-amber-700 font-semibold border border-amber-100 rounded-full">
              {stats.low_stock_products.length} Items Highlighted
            </span>
          </div>

          <div className="p-2 flex-1 overflow-x-auto">
            {stats.low_stock_products.length === 0 ? (
              <div className="py-16 text-center">
                <p className="text-sm text-slate-400">All products have comfortable stock counts. Excellent status!</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                    <th className="p-4">SKU Code</th>
                    <th className="p-4">Item Name</th>
                    <th className="p-4 text-center">In Stock</th>
                    <th className="p-4 text-right">Quick Restock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.low_stock_products.map((product) => {
                    const quantity = product.quantity;
                    const isSevere = quantity <= 2;
                    return (
                      <tr key={product.id} className="hover:bg-slate-50/50 transition-colors duration-150">
                        <td className="p-4 font-mono text-xs font-semibold text-slate-700">{product.sku}</td>
                        <td className="p-4 text-sm font-semibold text-slate-800">{product.name}</td>
                        <td className="p-4 text-center">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold leading-5 font-mono ${
                              isSevere ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {quantity} remaining
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end space-x-1.5">
                            <input
                              type="number"
                              min="1"
                              placeholder="Add"
                              id={`quick-restock-${product.id}`}
                              value={restockAmounts[product.id] ?? ""}
                              onChange={(e) => {
                                const val = parseInt(e.target.value);
                                setRestockAmounts(prev => ({ ...prev, [product.id]: isNaN(val) ? 0 : val }));
                              }}
                              className="w-16 px-1.5 py-1 text-xs border border-slate-200 rounded-lg text-center focus:outline-hidden focus:ring-1 focus:ring-indigo-600 focus:border-indigo-600"
                            />
                            <button
                              onClick={() => handleRestockSubmit(product.id)}
                              disabled={loadingId === product.id || (restockAmounts[product.id] ?? 0) <= 0}
                              className="px-2.5 py-1 text-xs font-bold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-slate-100 disabled:text-slate-400 cursor-pointer disabled:cursor-not-allowed transition-colors"
                            >
                              {loadingId === product.id ? "Adding" : "Restock"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Support & Quick Ops Checklist Panel */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-900">System Workflow Check</h3>
            <p className="text-xs text-slate-400 mt-1">Review guidelines before daily processing limits.</p>

            <ul className="mt-5 space-y-3">
              <li className="flex items-start space-x-3.5">
                <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-bold">1</div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Assign Unique Customer Accounts</h4>
                  <p className="text-[11px] text-slate-500">Customer profiles enforce unique validation on emails before checkout orders.</p>
                </div>
              </li>
              <li className="flex items-start space-x-3.5">
                <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-bold">2</div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Auto Inventory Allocation</h4>
                  <p className="text-[11px] text-slate-500">Upon order placement, stock quantities are depleted. Checked orders with deficient stock are blocked.</p>
                </div>
              </li>
              <li className="flex items-start space-x-3.5">
                <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-bold">3</div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Cancellations & Restocking</h4>
                  <p className="text-[11px] text-slate-500">Deleting or cancelling a completed order automatically restores all items back to stock.</p>
                </div>
              </li>
            </ul>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 mt-6 md:mt-0 flex items-center space-x-3.5">
            <Package size={30} className="text-indigo-500" />
            <div>
              <h4 className="text-xs font-bold text-slate-800">Unique Code Enforcement</h4>
              <p className="text-[11px] text-slate-400 leading-normal">Ensure correct SKU configuration for multi-warehouse integration.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
