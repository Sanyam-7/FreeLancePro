import React, { useState } from "react";
import Select from "react-select";
import Flag from "react-world-flags";
import { COUNTRIES } from "../data/countries";
import { X, User, Mail, Building2, Phone, MapPin, Globe, CheckCircle2, AlertCircle } from "lucide-react";
import { createClient } from "../services/clientService";
import toast from "react-hot-toast";

const countryOptions = COUNTRIES.map((c) => ({
  value: c.code,
  label: (
    <div className="flex items-center gap-2">
      <Flag code={c.code} className="w-5 h-4 rounded shadow-sm" />
      <span>{c.name}</span>
    </div>
  ),
}));

const customSelectStyles = {
  control: (base, state) => ({
    ...base,
    padding: "8px 4px",
    borderRadius: "10px",
    borderColor: state.isFocused ? "#3b82f6" : "#e2e8f0",
    borderWidth: "1px",
    boxShadow: state.isFocused ? "0 0 0 3px rgba(59, 130, 246, 0.1)" : "none",
    "&:hover": {
      borderColor: "#3b82f6",
    },
    transition: "all 0.2s",
  }),
  menu: (base) => ({
    ...base,
    borderRadius: "10px",
    overflow: "hidden",
    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)",
    border: "1px solid #e2e8f0",
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected
      ? "#3b82f6"
      : state.isFocused
      ? "#eff6ff"
      : "white",
    color: state.isSelected ? "white" : "#1e293b",
    padding: "10px 14px",
    cursor: "pointer",
    transition: "all 0.15s",
  }),
};

export default function AddClientForm({ loadClients }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    phone: "",
    address: "",
    country: "",
  });

  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState({});

  const validate = (field) => {
    if (field === "name" && !form.name.trim()) return "Name is required";
    if (field === "email" && !/\S+@\S+\.\S+/.test(form.email)) return "Invalid email";
    if (field === "phone" && form.phone.length < 8) return "Phone must be at least 8 digits";
    if (field === "country" && !form.country) return "Country is required";
    return null;
  };

  const isValid =
    form.name.trim() &&
    /\S+@\S+\.\S+/.test(form.email) &&
    form.phone.length >= 8 &&
    form.country;

  const handleSubmit = async () => {
    if (!isValid) return toast.error("Please fill all required fields correctly");

    setLoading(true);

    try {
      await createClient(form);
      toast.success("Client added successfully!", {
        icon: "✓",
        style: {
          borderRadius: "10px",
          background: "#10b981",
          color: "#fff",
        },
      });
      setForm({
        name: "",
        email: "",
        company: "",
        phone: "",
        address: "",
        country: "",
      });
      setTouched({});
      loadClients();
      document.getElementById("addClientModal").close();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add client");
    } finally {
      setLoading(false);
    }
  };

  const handleBlur = (field) => {
    setTouched({ ...touched, [field]: true });
  };

  const getFieldError = (field) => {
    return touched[field] ? validate(field) : null;
  };

  const getFieldStatus = (field) => {
    if (!touched[field]) return "default";
    return validate(field) ? "error" : "success";
  };

  return (
    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-5 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Add New Client</h2>
          <p className="text-blue-50 text-sm mt-0.5">Fill in the client details</p>
        </div>
        <button
          onClick={() => document.getElementById("addClientModal").close()}
          className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
        >
          <X size={22} className="text-white" />
        </button>
      </div>

      {/* Form Content - Scrollable */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="space-y-4">
          {/* Name Field */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Client Name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Enter client name"
                value={form.name}
                className={`w-full pl-10 pr-10 py-2.5 border rounded-lg outline-none transition-all text-slate-700 ${
                  getFieldStatus("name") === "error"
                    ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    : getFieldStatus("name") === "success"
                    ? "border-emerald-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    : "border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                }`}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                onBlur={() => handleBlur("name")}
              />
              {getFieldStatus("name") === "success" && (
                <CheckCircle2 size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-500" />
              )}
              {getFieldStatus("name") === "error" && (
                <AlertCircle size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-red-500" />
              )}
            </div>
            {getFieldError("name") && (
              <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                {getFieldError("name")}
              </p>
            )}
          </div>

          {/* Email Field */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Email Address <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                placeholder="client@example.com"
                value={form.email}
                className={`w-full pl-10 pr-10 py-2.5 border rounded-lg outline-none transition-all text-slate-700 ${
                  getFieldStatus("email") === "error"
                    ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    : getFieldStatus("email") === "success"
                    ? "border-emerald-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    : "border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                }`}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                onBlur={() => handleBlur("email")}
              />
              {getFieldStatus("email") === "success" && (
                <CheckCircle2 size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-500" />
              )}
              {getFieldStatus("email") === "error" && (
                <AlertCircle size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-red-500" />
              )}
            </div>
            {getFieldError("email") && (
              <p className="text-red-600 text-xs mt-1">{getFieldError("email")}</p>
            )}
          </div>

          {/* Company & Phone - Two Columns */}
          <div className="grid grid-cols-2 gap-4">
            {/* Company Field */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Company
              </label>
              <div className="relative">
                <Building2 size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Company name"
                  value={form.company}
                  className="w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all text-slate-700"
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                />
              </div>
            </div>

            {/* Phone Field */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Phone <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Phone size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="tel"
                  placeholder="+1 234 567 890"
                  value={form.phone}
                  className={`w-full pl-10 pr-10 py-2.5 border rounded-lg outline-none transition-all text-slate-700 ${
                    getFieldStatus("phone") === "error"
                      ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                      : getFieldStatus("phone") === "success"
                      ? "border-emerald-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                      : "border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  }`}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  onBlur={() => handleBlur("phone")}
                />
                {getFieldStatus("phone") === "success" && (
                  <CheckCircle2 size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-500" />
                )}
                {getFieldStatus("phone") === "error" && (
                  <AlertCircle size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-red-500" />
                )}
              </div>
              {getFieldError("phone") && (
                <p className="text-red-600 text-xs mt-1">{getFieldError("phone")}</p>
              )}
            </div>
          </div>

          {/* Address Field */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Address
            </label>
            <div className="relative">
              <MapPin size={18} className="absolute left-3 top-3 text-slate-400" />
              <textarea
                placeholder="Enter complete address"
                value={form.address}
                rows="2"
                className="w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all resize-none text-slate-700"
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              ></textarea>
            </div>
          </div>

          {/* Country Field */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Country <span className="text-red-500">*</span>
            </label>
            <Select
              options={countryOptions}
              placeholder="Select a country"
              styles={customSelectStyles}
              onChange={(val) => {
                setForm({ ...form, country: val.value });
                setTouched({ ...touched, country: true });
              }}
              onBlur={() => handleBlur("country")}
            />
            {getFieldError("country") && (
              <p className="text-red-600 text-xs mt-1">{getFieldError("country")}</p>
            )}
          </div>
        </div>
      </div>

      {/* Footer - Fixed */}
      <div className="border-t border-slate-200 px-6 py-4 bg-slate-50">
        <button
          onClick={handleSubmit}
          disabled={!isValid || loading}
          className={`w-full py-2.5 rounded-lg font-semibold transition-all ${
            isValid && !loading
              ? "bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg active:scale-[0.98]"
              : "bg-slate-300 text-slate-500 cursor-not-allowed"
          }`}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Adding...
            </span>
          ) : (
            "Add Client"
          )}
        </button>
      </div>
    </div>
  );
}