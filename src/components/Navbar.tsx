import { LayoutDashboard, Package, Users, ShoppingCart, ShieldAlert, X } from "lucide-react";

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  lowStockCount: number;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (isOpen: boolean) => void;
}

export default function Navbar({ currentTab, setCurrentTab, lowStockCount, isSidebarOpen, setIsSidebarOpen }: NavbarProps) {
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "products", label: "Products", icon: Package },
    { id: "customers", label: "Customers", icon: Users },
    { id: "orders", label: "Orders", icon: ShoppingCart },
  ];

  return (
    <aside className={`fixed md:static inset-y-0 left-0 z-50 w-[260px] bg-slate-900 text-slate-100 flex flex-col h-screen border-r border-slate-800 shrink-0 select-none transition-transform duration-300 ease-in-out md:translate-x-0 ${
      isSidebarOpen ? "translate-x-0" : "-translate-x-full"
    }`}>
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-800 flex items-center space-x-3 relative">
        <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center font-bold text-xl text-white shadow-lg shadow-indigo-500/20">
          I
        </div>
        <div>
          <h1 className="text-base font-bold tracking-tight text-white leading-none">Nexus Inventory</h1>
          <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase">Enterprise Suite</span>
        </div>
        {/* Close Button - Mobile Only */}
        <button
          onClick={() => setIsSidebarOpen(false)}
          className="md:hidden absolute top-5 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          aria-label="Close menu"
        >
          <X size={18} />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-link-${item.id}`}
              onClick={() => {
                setCurrentTab(item.id);
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${
                isActive
                  ? "bg-indigo-600/10 text-indigo-400 border-l-4 border-indigo-500 font-semibold"
                  : "text-slate-400 hover:text-white hover:bg-slate-850"
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon size={18} className={isActive ? "text-indigo-400" : "text-slate-400"} />
                <span>{item.label}</span>
              </div>
              {item.id === "dashboard" && lowStockCount > 0 && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white animate-pulse">
                  {lowStockCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Profile Admin Card */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/20">
        <div className="flex items-center space-x-3 p-2">
          <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm shrink-0">
            G
          </div>
          <div className="flex flex-col text-left truncate">
            <span className="text-sm font-semibold text-white leading-normal truncate">Geethamsh</span>
            <span className="text-[11px] text-slate-500 truncate">Lead Admin</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
