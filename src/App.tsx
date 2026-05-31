import { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import Dashboard from "./components/Dashboard";
import Products from "./components/Products";
import Customers from "./components/Customers";
import Orders from "./components/Orders";
import { Product, Customer, Order, DashboardStats } from "./types";
import { Loader2, RefreshCw, Menu } from "lucide-react";

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>("dashboard");
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [errorStatus, setErrorStatus] = useState<string>("");
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

  // Close sidebar on route change
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [currentTab]);

  // Re-fetch all elements from backend for live synchronization
  const reloadData = async () => {
    try {
      const [resProds, resCusts, resOrds, resStats] = await Promise.all([
        fetch("/api/products"),
        fetch("/api/customers"),
        fetch("/api/orders"),
        fetch("/api/dashboard/stats")
      ]);

      if (!resProds.ok || !resCusts.ok || !resOrds.ok || !resStats.ok) {
        throw new Error("Unable to communicate with the fullstack database APIs.");
      }

      const [prodsData, custsData, ordsData, statsData] = await Promise.all([
        resProds.json(),
        resCusts.json(),
        resOrds.json(),
        resStats.json()
      ]);

      setProducts(prodsData);
      setCustomers(custsData);
      setOrders(ordsData);
      setStats(statsData);
      setErrorStatus("");
    } catch (e: any) {
      console.error(e);
      setErrorStatus("Could not establish a connection to local SQLite APIs. Retrying...");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reloadData();
  }, []);

  // --- API Handlers ---
  const handleCreateProduct = async (payload: Omit<Product, "id">): Promise<boolean> => {
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        await reloadData();
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  };

  const handleUpdateProduct = async (id: number, payload: Partial<Product>): Promise<boolean> => {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        await reloadData();
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  };

  const handleQuickRestock = async (productId: number, addQuantity: number): Promise<void> => {
    // 1. find individual product
    const product = products.find(p => p.id === productId);
    if (!product) return;

    // 2. update to sum quantities
    const newQty = product.quantity + addQuantity;
    await handleUpdateProduct(productId, { quantity: newQty });
  };

  const handleDeleteProduct = async (id: number): Promise<void> => {
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (res.ok) {
        await reloadData();
      }
    } catch (e) {
      console.error("Failed to delete product", e);
    }
  };

  const handleCreateCustomer = async (payload: Omit<Customer, "id">): Promise<boolean> => {
    try {
      const res = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        await reloadData();
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  };

  const handleDeleteCustomer = async (id: number): Promise<void> => {
    try {
      const res = await fetch(`/api/customers/${id}`, { method: "DELETE" });
      if (res.ok) {
        await reloadData();
      }
    } catch (e) {
      console.error("Failed to delete customer", e);
    }
  };

  const handleCreateOrder = async (orderPayload: { customer_id: number; items: { product_id: number; quantity: number }[] }): Promise<string | null> => {
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload)
      });
      const data = await res.json();
      if (res.ok) {
        await reloadData();
        return null; // indicates success
      }
      return data.detail || "Unable to complete order. Please checks stock values.";
    } catch (e) {
      return "Critical backend connection failure. Try processing again.";
    }
  };

  const handleCancelOrder = async (id: number): Promise<void> => {
    try {
      const res = await fetch(`/api/orders/${id}`, { method: "DELETE" });
      if (res.ok) {
        await reloadData();
      }
    } catch (e) {
      console.error("Failed to cancel order", e);
    }
  };

  const renderActiveTab = () => {
    switch (currentTab) {
      case "dashboard":
        return (
          <Dashboard
            stats={stats || { total_products: 0, total_customers: 0, total_orders: 0, low_stock_count: 0, low_stock_products: [] }}
            onQuickRestock={handleQuickRestock}
            setCurrentTab={setCurrentTab}
          />
        );
      case "products":
        return (
          <Products
            products={products}
            onCreateProduct={handleCreateProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
          />
        );
      case "customers":
        return (
          <Customers
            customers={customers}
            onCreateCustomer={handleCreateCustomer}
            onDeleteCustomer={handleDeleteCustomer}
          />
        );
      case "orders":
        return (
          <Orders
            orders={orders}
            customers={customers}
            products={products}
            onCreateOrder={handleCreateOrder}
            onCancelOrder={handleCancelOrder}
          />
        );
      default:
        return <div>Tab not resolved.</div>;
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-slate-50 text-slate-600">
        <Loader2 className="animate-spin text-indigo-600 mb-3" size={36} />
        <p className="text-sm font-semibold tracking-wide font-sans">Bootstrapping SQLite Database Engine...</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans text-slate-800 relative">
      {/* Mobile Backdrop Overlay */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 md:hidden transition-opacity duration-300"
          id="sidebar-backdrop"
        />
      )}

      {/* Sidebar Navbar */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        lowStockCount={stats?.low_stock_count || 0}
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
      />

      {/* Mobile Fixed Top Navbar */}
      <div className="fixed top-0 left-0 right-0 h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 z-30 md:hidden text-white select-none shadow-md">
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="p-2 text-slate-300 hover:text-white cursor-pointer transition-colors"
          aria-label="Open menu"
          id="btn-hamburger"
        >
          <Menu size={24} />
        </button>
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 bg-indigo-500 rounded flex items-center justify-center font-bold text-sm text-white">
            I
          </div>
          <span className="font-semibold tracking-tight text-sm text-white">Nexus Inventory</span>
        </div>
        <button
          onClick={() => {
            setLoading(true);
            reloadData();
          }}
          className="p-2 text-slate-400 hover:text-white cursor-pointer transition-colors"
          title="Sync Database"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Main Container */}
      <div className="flex-1 flex flex-col h-full overflow-hidden pt-16 md:pt-0">
        {/* Header toolbar */}
        <header className="hidden md:flex bg-white border-b border-slate-150 items-center justify-between px-8 py-4.5 select-none shrink-0 w-full">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-slate-400 capitalize">{currentTab}</span>
            <span className="text-xs text-slate-300">/</span>
            <span className="text-xs font-semibold text-slate-600">Inventory Workspace</span>
          </div>
          <div className="flex items-center space-x-4">
            {errorStatus && (
              <span className="text-xs text-red-650 font-bold bg-red-50 border border-red-100 px-3 py-1 rounded-lg animate-pulse block">
                {errorStatus}
              </span>
            )}
            <button
              onClick={() => {
                setLoading(true);
                reloadData();
              }}
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors flex items-center justify-center"
              title="Sync Database"
            >
              <RefreshCw size={15} />
            </button>
            <div className="h-6 w-[1px] bg-slate-200"></div>
            <div className="flex items-center space-x-2.5">
              <div className="h-7 w-7 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-white text-xs shadow-xs">
                U
              </div>
              <span className="text-xs font-semibold text-slate-750 font-sans font-medium">Store Manager</span>
            </div>
          </div>
        </header>

        {/* Content Panel Scroll area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-50/55 scroll-smooth w-full">
          <div className="max-w-6xl mx-auto pb-12 w-full">
            {renderActiveTab()}
          </div>
        </main>
      </div>
    </div>
  );
}
