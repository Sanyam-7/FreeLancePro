import React, { useState, useEffect } from "react";
import MainLayout from "../layouts/MainLayout";
import { getClients } from "../services/clientService";
import { createInvoice } from "../services/invoiceService";
import { useNavigate } from "react-router-dom";
import { useWorkStore } from "../store/useWorkStore";
import { useTimeStore } from "../store/useTimeStore";
import toast from "react-hot-toast";
import { FaFileInvoiceDollar, FaUser, FaCalendar, FaPlus, FaTrash } from "react-icons/fa";

export default function CreateInvoice() {
  const navigate = useNavigate();

  /* -------------------- CLIENT & INVOICE INFO -------------------- */
  const [clients, setClients] = useState([]);
  const [clientId, setClientId] = useState("");
  const [invoiceDate, setInvoiceDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const { completedWork, loadCompletedWork } = useWorkStore();
  const { uninvoicedEntries, loadUninvoicedEntries } = useTimeStore();

  /* -------------------- ITEMS -------------------- */
  const [items, setItems] = useState([
    { title: "", quantity: 1, rate: 0, amount: 0 },
  ]);

  /* -------------------- TAX -------------------- */
  const [gstPercent, setGstPercent] = useState(18);

  /* -------------------- SELLER DETAILS -------------------- */
  const [seller, setSeller] = useState({
    businessName: "",
    address: "",
    gstNumber: "",
    email: "",
    phone: "",
    bankName: "",
    accountNumber: "",
    ifsc: "",
  });

  /* -------------------- LOADING & VALIDATION -------------------- */
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingClients, setLoadingClients] = useState(true);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setLoadingClients(true);
    getClients()
      .then((res) => {
        setClients(res.data);
        setLoadingClients(false);
      })
      .catch(() => {
        toast.error("Failed to load clients");
        setLoadingClients(false);
      });
  }, []);

  useEffect(() => {
    if (!clientId) return;

    loadCompletedWork(clientId);
    loadUninvoicedEntries(clientId);
  }, [clientId]);

  /* -------------------- HANDLE CLIENT CHANGE -------------------- */
  const handleClientChange = (newClientId) => {
    setClientId(newClientId);
    clearError("clientId");
    
    // ✅ RESET ITEMS when client changes - only keep manually added items
    setItems((prevItems) =>
      prevItems.filter((item) => !item.source || item.source === "manual")
    );
    
    // If no items left, add one empty item
    setItems((prevItems) =>
      prevItems.length === 0
        ? [{ title: "", quantity: 1, rate: 0, amount: 0 }]
        : prevItems
    );
  };

  /* -------------------- VALIDATION -------------------- */
  const validateForm = () => {
    const newErrors = {};

    if (!clientId) newErrors.clientId = "Please select a client";
    if (!invoiceDate) newErrors.invoiceDate = "Invoice date is required";
    if (!dueDate) newErrors.dueDate = "Due date is required";
    
    if (invoiceDate && dueDate && new Date(dueDate) < new Date(invoiceDate)) {
      newErrors.dueDate = "Due date must be after invoice date";
    }

    items.forEach((item, idx) => {
      if (!item.title || item.title.trim() === "") {
        newErrors[`item_${idx}_title`] = "Item title is required";
      }
      if (item.quantity <= 0) {
        newErrors[`item_${idx}_quantity`] = "Quantity must be greater than 0";
      }
      if (item.rate < 0) {
        newErrors[`item_${idx}_rate`] = "Rate cannot be negative";
      }
    });

    if (gstPercent < 0 || gstPercent > 100) {
      newErrors.gstPercent = "GST must be between 0 and 100";
    }

    if (!seller.businessName) newErrors.businessName = "Business name is required";
    if (seller.email && !/\S+@\S+\.\S+/.test(seller.email)) {
      newErrors.email = "Invalid email format";
    }
    if (seller.phone && !/^\d{10}$/.test(seller.phone.replace(/\D/g, ""))) {
      newErrors.phone = "Invalid phone number";
    }
    if (seller.gstNumber && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(seller.gstNumber)) {
      newErrors.gstNumber = "Invalid GST number format";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* -------------------- ITEM HANDLERS -------------------- */
  const updateItem = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;
    updated[index].amount = updated[index].quantity * updated[index].rate;
    setItems(updated);
    
    // Clear errors for this field
    const errorKey = `item_${index}_${field}`;
    if (errors[errorKey]) {
      setErrors({ ...errors, [errorKey]: undefined });
    }
  };

  const addItem = () =>
    setItems([...items, { title: "", quantity: 1, rate: 0, amount: 0, source: "manual" }]);

  /* -------------------- ADD WORK TO ITEMS -------------------- */
  const addWorkToItems = (work) => {
    // Check if already added
    const alreadyAdded = items.some(item => item.sourceId === work._id && item.source === "work");
    if (alreadyAdded) {
      toast.error("This work is already added");
      return;
    }

    setItems((prev) => [
      ...prev,
      {
        title: work.title,
        quantity: 1,
        rate: work.amount || 0,
        amount: work.amount || 0,
        source: "work",
        sourceId: work._id,
      },
    ]);
    toast.success("Work added to invoice");
  };

  /* -------------------- ADD TIME ENTRY TO ITEMS -------------------- */
  const addTimeToItems = (entry) => {
    // Check if already added
    const alreadyAdded = items.some(item => item.sourceId === entry._id && item.source === "time");
    if (alreadyAdded) {
      toast.error("This time entry is already added");
      return;
    }

    const hours = entry.durationMinutes / 60;
    const amount = hours * entry.hourlyRate;

    setItems((prev) => [
      ...prev,
      {
        title: `${entry.taskName || entry.projectName} (${hours.toFixed(2)}h)`,
        quantity: 1,
        rate: amount,
        amount,
        source: "time",
        sourceId: entry._id,
      },
    ]);
    toast.success("Time entry added to invoice");
  };

  const removeItem = (index) => {
    if (items.length === 1) {
      toast.error("At least one item is required");
      return;
    }
    setItems(items.filter((_, i) => i !== index));
  };

  /* -------------------- CALCULATIONS -------------------- */
  const subtotal = items.reduce((s, i) => s + i.amount, 0);
  const gstAmount = (subtotal * gstPercent) / 100;
  const total = subtotal + gstAmount;

  /* -------------------- SUBMIT -------------------- */
  const submitInvoice = async () => {
    if (!validateForm()) {
      toast.error("Please fix all errors before submitting");
      return;
    }

    setIsSubmitting(true);

    try {
      await createInvoice({
        clientId,
        items,
        gstPercent,
        invoiceDate,
        dueDate,
        seller,
      });

      toast.success("Invoice created successfully! 🎉");
      navigate("/invoices");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to create invoice");
      setIsSubmitting(false);
    }
  };

  const clearError = (field) => {
    if (errors[field]) {
      setErrors({ ...errors, [field]: undefined });
    }
  };

  const isFormValid = () => {
    return (
      clientId &&
      invoiceDate &&
      dueDate &&
      items.every((item) => item.title && item.quantity > 0 && item.rate >= 0) &&
      seller.businessName &&
      (!seller.email || /\S+@\S+\.\S+/.test(seller.email))
    );
  };

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-blue-100">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-8 py-8">
              <div className="flex items-center gap-4">
                <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                  <FaFileInvoiceDollar className="text-white text-3xl" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-white">Create New Invoice</h1>
                  <p className="text-blue-100 mt-1">Generate professional invoices in minutes</p>
                </div>
              </div>
            </div>

            <div className="p-8 space-y-8">
              {/* ================= CLIENT & DATES ================= */}
              <section>
                <div className="flex items-center gap-3 mb-6">
                  <div className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-xl w-10 h-10 flex items-center justify-center font-bold text-lg shadow-lg">
                    1
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800">Client & Invoice Details</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <FaUser className="text-blue-500" />
                      Client <span className="text-red-500">*</span>
                    </label>
                    {loadingClients ? (
                      <div className="border-2 border-gray-200 p-3 rounded-xl bg-gray-50 animate-pulse h-12"></div>
                    ) : (
                      <select
                        className={`border-2 p-3 rounded-xl w-full focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all ${
                          errors.clientId ? "border-red-500" : "border-gray-200"
                        }`}
                        value={clientId}
                        onChange={(e) => handleClientChange(e.target.value)}
                      >
                        <option value="">Select Client</option>
                        {clients.map((c) => (
                          <option key={c._id} value={c._id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    )}
                    {errors.clientId && (
                      <p className="text-red-500 text-xs flex items-center gap-1">
                        <span>⚠️</span> {errors.clientId}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <FaCalendar className="text-blue-500" />
                      Invoice Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      className={`border-2 p-3 rounded-xl w-full focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all ${
                        errors.invoiceDate ? "border-red-500" : "border-gray-200"
                      }`}
                      value={invoiceDate}
                      onChange={(e) => {
                        setInvoiceDate(e.target.value);
                        clearError("invoiceDate");
                      }}
                    />
                    {errors.invoiceDate && (
                      <p className="text-red-500 text-xs flex items-center gap-1">
                        <span>⚠️</span> {errors.invoiceDate}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <FaCalendar className="text-blue-500" />
                      Due Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      className={`border-2 p-3 rounded-xl w-full focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all ${
                        errors.dueDate ? "border-red-500" : "border-gray-200"
                      }`}
                      value={dueDate}
                      onChange={(e) => {
                        setDueDate(e.target.value);
                        clearError("dueDate");
                      }}
                    />
                    {errors.dueDate && (
                      <p className="text-red-500 text-xs flex items-center gap-1">
                        <span>⚠️</span> {errors.dueDate}
                      </p>
                    )}
                  </div>
                </div>
              </section>

              {/* ================= AUTO ADD ================= */}
              {clientId && (
                <section className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border-2 border-blue-200">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">Quick Add Items</h3>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* COMPLETED WORK */}
                    <div className="bg-white rounded-xl p-5 shadow-sm border border-blue-100">
                      <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                        <span className="bg-green-100 text-green-700 px-2 py-1 rounded-lg text-xs font-bold">
                          {completedWork.length}
                        </span>
                        Completed Work
                      </h4>

                      {completedWork.length === 0 ? (
                        <p className="text-sm text-gray-500 italic">No completed work available</p>
                      ) : (
                        <div className="space-y-2 max-h-48 overflow-y-auto">
                          {completedWork.map((w) => (
                            <div
                              key={w._id}
                              className="flex justify-between items-center p-2 hover:bg-blue-50 rounded-lg transition-all"
                            >
                              <span className="text-sm font-medium text-gray-700">{w.title}</span>
                              <button
                                onClick={() => addWorkToItems(w)}
                                className="text-blue-600 hover:text-blue-700 text-sm font-semibold hover:bg-blue-100 px-3 py-1 rounded-lg transition-all"
                              >
                                + Add
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* TIME ENTRIES */}
                    <div className="bg-white rounded-xl p-5 shadow-sm border border-purple-100">
                      <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                        <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-lg text-xs font-bold">
                          {uninvoicedEntries.length}
                        </span>
                        Un-invoiced Time
                      </h4>

                      {uninvoicedEntries.length === 0 ? (
                        <p className="text-sm text-gray-500 italic">No time entries available</p>
                      ) : (
                        <div className="space-y-2 max-h-48 overflow-y-auto">
                          {uninvoicedEntries.map((t) => (
                            <div
                              key={t._id}
                              className="flex justify-between items-center p-2 hover:bg-purple-50 rounded-lg transition-all"
                            >
                              <div>
                                <span className="text-sm font-medium text-gray-700 block">
                                  {t.taskName || t.projectName}
                                </span>
                                <span className="text-xs text-gray-500">
                                  {(t.durationMinutes / 60).toFixed(2)}h @ ₹{t.hourlyRate}/hr
                                </span>
                              </div>
                              <button
                                onClick={() => addTimeToItems(t)}
                                className="text-purple-600 hover:text-purple-700 text-sm font-semibold hover:bg-purple-100 px-3 py-1 rounded-lg transition-all"
                              >
                                + Add
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </section>
              )}

              {/* ================= ITEMS ================= */}
              <section>
                <div className="flex items-center gap-3 mb-6">
                  <div className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-xl w-10 h-10 flex items-center justify-center font-bold text-lg shadow-lg">
                    2
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800">Invoice Items</h2>
                </div>

                <div className="space-y-4">
                  <div className="hidden md:grid md:grid-cols-12 gap-4 text-sm font-semibold text-gray-600 px-4">
                    <div className="md:col-span-5">Item Description</div>
                    <div className="md:col-span-2">Quantity</div>
                    <div className="md:col-span-2">Rate (₹)</div>
                    <div className="md:col-span-2">Amount</div>
                    <div className="md:col-span-1"></div>
                  </div>

                  {items.map((item, idx) => (
                    <div key={idx} className="bg-gradient-to-br from-gray-50 to-blue-50 rounded-xl p-4 border-2 border-gray-200 hover:border-blue-300 transition-all">
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                        <div className="md:col-span-5">
                          <input
                            placeholder="Service / Work description"
                            className={`border-2 p-3 rounded-xl w-full focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all ${
                              errors[`item_${idx}_title`] ? "border-red-500" : "border-gray-200"
                            }`}
                            value={item.title}
                            onChange={(e) => updateItem(idx, "title", e.target.value)}
                          />
                          {errors[`item_${idx}_title`] && (
                            <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                              <span>⚠️</span> {errors[`item_${idx}_title`]}
                            </p>
                          )}
                        </div>
                        
                        <div className="md:col-span-2">
                          <input
                            type="number"
                            min="1"
                            className={`border-2 p-3 rounded-xl w-full focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all ${
                              errors[`item_${idx}_quantity`] ? "border-red-500" : "border-gray-200"
                            }`}
                            value={item.quantity}
                            onChange={(e) =>
                              updateItem(idx, "quantity", Number(e.target.value))
                            }
                          />
                        </div>
                        
                        <div className="md:col-span-2">
                          <input
                            type="number"
                            min="0"
                            className={`border-2 p-3 rounded-xl w-full focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all ${
                              errors[`item_${idx}_rate`] ? "border-red-500" : "border-gray-200"
                            }`}
                            value={item.rate}
                            onChange={(e) =>
                              updateItem(idx, "rate", Number(e.target.value))
                            }
                          />
                        </div>
                        
                        <div className="md:col-span-2">
                          <div className="bg-blue-100 text-blue-700 font-bold text-lg p-3 rounded-xl text-center">
                            ₹{item.amount.toFixed(2)}
                          </div>
                        </div>
                        
                        <div className="md:col-span-1 flex justify-center">
                          <button
                            onClick={() => removeItem(idx)}
                            className="text-red-500 hover:text-white hover:bg-red-500 p-2 rounded-lg transition-all disabled:opacity-30"
                            disabled={items.length === 1}
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  <button
                    onClick={addItem}
                    className="w-full border-2 border-dashed border-blue-300 hover:border-blue-500 text-blue-600 hover:bg-blue-50 font-semibold py-4 rounded-xl flex items-center justify-center gap-2 transition-all"
                  >
                    <FaPlus /> Add New Item
                  </button>
                </div>
              </section>

              {/* ================= GST ================= */}
              <section>
                <div className="flex items-center gap-3 mb-6">
                  <div className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-xl w-10 h-10 flex items-center justify-center font-bold text-lg shadow-lg">
                    3
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800">Tax Information</h2>
                </div>
                
                <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-6 rounded-2xl border-2 border-amber-200">
                  <div className="flex items-center gap-4">
                    <label className="font-semibold text-gray-700 text-lg">GST Percentage</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      className={`border-2 p-3 rounded-xl w-32 focus:ring-4 focus:ring-amber-100 focus:border-amber-500 transition-all text-center font-bold ${
                        errors.gstPercent ? "border-red-500" : "border-amber-300"
                      }`}
                      value={gstPercent}
                      onChange={(e) => {
                        setGstPercent(Number(e.target.value));
                        clearError("gstPercent");
                      }}
                    />
                    <span className="text-gray-600 font-semibold text-xl">%</span>
                  </div>
                  {errors.gstPercent && (
                    <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                      <span>⚠️</span> {errors.gstPercent}
                    </p>
                  )}
                </div>
              </section>

              {/* ================= SELLER DETAILS ================= */}
              <section>
                <div className="flex items-center gap-3 mb-6">
                  <div className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-xl w-10 h-10 flex items-center justify-center font-bold text-lg shadow-lg">
                    4
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800">Your Business Details</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {Object.keys(seller).map((key) => (
                    <div key={key} className="space-y-2">
                      <label className="block text-sm font-semibold text-gray-700 capitalize">
                        {key.replace(/([A-Z])/g, " $1")}
                        {key === "businessName" && <span className="text-red-500">*</span>}
                      </label>
                      <input
                        className={`border-2 p-3 rounded-xl w-full focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all ${
                          errors[key] ? "border-red-500" : "border-gray-200"
                        }`}
                        value={seller[key]}
                        onChange={(e) => {
                          setSeller({ ...seller, [key]: e.target.value });
                          clearError(key);
                        }}
                      />
                      {errors[key] && (
                        <p className="text-red-500 text-xs flex items-center gap-1">
                          <span>⚠️</span> {errors[key]}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              {/* ================= TOTALS ================= */}
              <section className="bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 rounded-2xl p-8 text-white shadow-2xl">
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-blue-100">
                    <span className="font-medium text-lg">Subtotal:</span>
                    <span className="text-2xl font-semibold">₹{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center text-blue-100">
                    <span className="font-medium text-lg">GST ({gstPercent}%):</span>
                    <span className="text-2xl font-semibold">₹{gstAmount.toFixed(2)}</span>
                  </div>
                  <div className="border-t-2 border-white/30 pt-4 mt-4"></div>
                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold">Total Amount:</span>
                    <span className="text-4xl font-bold">₹{total.toFixed(2)}</span>
                  </div>
                </div>
              </section>

              {/* ================= SUBMIT ================= */}
              <div className="flex gap-4 pt-4">
                <button
                  onClick={submitInvoice}
                  disabled={isSubmitting || !isFormValid()}
                  className={`flex-1 px-8 py-5 rounded-2xl font-bold text-lg transition-all transform shadow-xl ${
                    isSubmitting || !isFormValid()
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 text-white hover:scale-[1.02]"
                  }`}
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center gap-3">
                      <svg className="animate-spin h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Creating Invoice...
                    </span>
                  ) : (
                    "Create Invoice"
                  )}
                </button>
                
                <button
                  onClick={() => navigate("/invoices")}
                  disabled={isSubmitting}
                  className="px-8 py-4 rounded-xl font-semibold text-lg border-2 border-gray-300 text-gray-700 hover:bg-gray-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}