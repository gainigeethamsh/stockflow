import React, { useState } from "react";
import { Plus, Trash2, Search, X, CheckCircle, AlertCircle, Mail, Phone, ShieldX } from "lucide-react";
import { Customer } from "../types";

interface CustomersProps {
  customers: Customer[];
  onCreateCustomer: (customer: Omit<Customer, "id">) => Promise<boolean>;
  onDeleteCustomer: (id: number) => Promise<void>;
}

export default function Customers({ customers, onCreateCustomer, onDeleteCustomer }: CustomersProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: ""
  });

  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const validateEmail = (email: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const name = formData.full_name.trim();
    const email = formData.email.trim();
    const phone = formData.phone.trim();

    if (!name) {
      setErrorMsg("Please provide the customer's full name.");
      return;
    }

    if (!validateEmail(email)) {
      setErrorMsg("Please provide a valid email format (e.g. name@example.com).");
      return;
    }

    setLoading(true);
    try {
      const success = await onCreateCustomer({ full_name: name, email, phone: phone || undefined });
      if (success) {
        setSuccessMsg(`Customer account '${name}' created successfully!`);
        setTimeout(() => {
          setIsFormOpen(false);
          setFormData({ full_name: "", email: "", phone: "" });
          setSuccessMsg("");
        }, 1500);
      } else {
        setErrorMsg("Email Conflict: A customer with this email address already exists. Emails must be unique.");
      }
    } catch (e: any) {
      setErrorMsg(e.message || "An error occurred creating customer.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = async (customer: Customer) => {
    if (window.confirm(`Warning: Deleting customer "${customer.full_name}" will also cascade delete all associated order metrics! Are you sure you want to proceed?`)) {
      await onDeleteCustomer(customer.id);
    }
  };

  const filteredCustomers = customers.filter(c =>
    c.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Customer Accounts</h2>
          <p className="text-sm text-slate-500 mt-1">Register client databases, manage notifications profiles, and trace checkout records.</p>
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          id="btn-add-customer"
          className="flex items-center justify-center space-x-2 bg-indigo-600 text-white hover:bg-indigo-700 px-5 py-2.5 rounded-xl text-sm font-semibold shadow-lg shadow-indigo-500/10 cursor-pointer transition-all duration-150"
        >
          <Plus size={18} />
          <span>Add Customer</span>
        </button>
      </div>

      {/* Control row */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96 select-none">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search profiles by name or email address..."
            id="search-customers"
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:bg-white focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 transition-all font-medium py-2.5"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="text-xs text-slate-400 font-medium tracking-wide">
          Showing {filteredCustomers.length} of {customers.length} registered profiles
        </div>
      </div>

      {/* Customer List view */}
      {filteredCustomers.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-16 text-center shadow-xs">
          <p className="text-slate-400 font-medium">No customer profiles match the filter. Click "Add Customer" to create.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCustomers.map((customer) => (
            <div
              key={customer.id}
              className="bg-white border border-slate-100 rounded-2xl shadow-xs p-5 hover:shadow-md hover:border-slate-250 transition-all duration-200 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3 select-none">
                    <div className="h-10 w-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-700 text-sm">
                      {customer.full_name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 line-clamp-1">{customer.full_name}</h4>
                      <span className="text-[10px] font-mono text-slate-400">ID: #{customer.id}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteClick(customer)}
                    id={`delete-customer-${customer.id}`}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer transition-colors"
                    title="Delete customer"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                <div className="border-t border-slate-100 pt-4 space-y-2">
                  <div className="flex items-center space-x-2.5 text-xs text-slate-500">
                    <Mail size={14} className="text-slate-400 shrink-0" />
                    <span className="truncate" title={customer.email}>{customer.email}</span>
                  </div>
                  <div className="flex items-center space-x-2.5 text-xs text-slate-500">
                    <Phone size={14} className="text-slate-400 shrink-0" />
                    <span>{customer.phone || "No phone registered"}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form Drawer / Dialog Backdrop */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden border border-slate-100">
            {/* Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Add Customer Profile</h3>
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
                <label className="block text-xs font-bold text-slate-650 uppercase tracking-wider mb-1.5">Full Name *</label>
                <input
                  type="text"
                  name="full_name"
                  id="customer-input-fullname"
                  placeholder="e.g. Martha Wayne"
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 font-medium"
                  value={formData.full_name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-650 uppercase tracking-wider mb-1.5">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  id="customer-input-email"
                  placeholder="e.g. martha@waynecorp.com"
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 font-medium"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-650 uppercase tracking-wider mb-1.5">Phone Number (Optional)</label>
                <input
                  type="text"
                  name="phone"
                  id="customer-input-phone"
                  placeholder="e.g. +1 555-0150"
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 font-medium"
                  value={formData.phone}
                  onChange={handleInputChange}
                />
              </div>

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
                  disabled={loading}
                  id="customer-submit-form"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 text-white rounded-lg text-sm font-semibold transition shadow-md shadow-indigo-500/15 cursor-pointer"
                >
                  {loading ? "Adding..." : "Add Profile"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
