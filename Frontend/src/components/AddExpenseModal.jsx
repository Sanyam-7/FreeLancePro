import { useState } from "react";
import { useExpenseStore } from "../store/useExpenseStore";
import toast from "react-hot-toast";

const categories = [
  "Software",
  "Internet",
  "Travel",
  "Office Rent",
  "Marketing",
  "Equipment",
  "Utilities",
  "Tax",
  "Other",
];

const paymentMethods = ["UPI", "Card", "Cash", "Bank Transfer", "Wallet"];

export default function AddExpenseModal({ onClose }) {
  const { createExpense, loadExpenses } = useExpenseStore();

  const initialForm = {
    title: "",
    category: "Software",
    amount: "",
    expenseDate: "",
    paymentMethod: "UPI",
    notes: "",
  };

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);

  const isFormValid =
    form.title.trim() &&
    form.category &&
    form.amount > 0 &&
    form.expenseDate &&
    form.paymentMethod;

  const resetForm = () => {
    setForm(initialForm);
  };

  const submit = async () => {
    if (!isFormValid) {
      toast.error("Please fill all required fields");
      return;
    }

    try {
      setLoading(true);
      await createExpense(form);
      await loadExpenses();
      toast.success("Expense added successfully");
      resetForm();
      onClose();
    } catch (err) {
      toast.error("Failed to add expense");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    resetForm();
    onClose();
  };

  return (
    <div className="fixed !m-0 inset-0 bg-gradient-to-br from-slate-900/50 via-purple-900/50 to-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn">
      <div className="bg-white w-[480px] rounded-3xl shadow-2xl overflow-hidden animate-slideUp">
        {/* Header with Gradient */}
        <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">Add Expense</h2>
              <p className="text-purple-100 text-sm mt-1">Track your business spending</p>
            </div>
            <button 
              onClick={handleCancel}
              className="text-white/80 hover:text-white hover:bg-white/20 rounded-full p-2 transition-all"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Form Content */}
        <div className="px-8 py-6 space-y-5 max-h-[520px] overflow-y-auto">
          {/* Title */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <span className="text-red-500">*</span>
              Expense Title
            </label>
            <input
              placeholder="e.g. Adobe Creative Cloud Subscription"
              className="border-2 border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 p-3 rounded-xl w-full transition-all outline-none"
              value={form.title}
              onChange={(e) =>
                setForm({ ...form, title: e.target.value })
              }
            />
          </div>

          {/* Category & Payment Method Row */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <span className="text-red-500">*</span>
                Category
              </label>
              <select
                className="border-2 border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 p-3 rounded-xl w-full transition-all outline-none bg-white"
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
              >
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <span className="text-red-500">*</span>
                Payment Method
              </label>
              <select
                className="border-2 border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 p-3 rounded-xl w-full transition-all outline-none bg-white"
                value={form.paymentMethod}
                onChange={(e) =>
                  setForm({ ...form, paymentMethod: e.target.value })
                }
              >
                {paymentMethods.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Amount & Date Row */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <span className="text-red-500">*</span>
                Amount
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-semibold">₹</span>
                <input
                  type="number"
                  min="1"
                  placeholder="1,500"
                  className="border-2 border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 p-3 pl-8 rounded-xl w-full transition-all outline-none"
                  value={form.amount}
                  onChange={(e) =>
                    setForm({ ...form, amount: Number(e.target.value) })
                  }
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <span className="text-red-500">*</span>
                Date
              </label>
              <input
                type="date"
                className="border-2 border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 p-3 rounded-xl w-full transition-all outline-none"
                value={form.expenseDate}
                onChange={(e) =>
                  setForm({ ...form, expenseDate: e.target.value })
                }
              />
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">
              Notes <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <textarea
              placeholder="Add any additional details about this expense..."
              rows="3"
              className="border-2 border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 p-3 rounded-xl w-full transition-all outline-none resize-none"
              value={form.notes}
              onChange={(e) =>
                setForm({ ...form, notes: e.target.value })
              }
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-50 px-8 py-5 flex justify-end gap-3 border-t border-slate-200">
          <button
            onClick={handleCancel}
            disabled={loading}
            className="px-6 py-2.5 rounded-xl border-2 border-slate-300 hover:bg-slate-100 font-semibold text-slate-700 transition-all disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            onClick={submit}
            disabled={!isFormValid || loading}
            className={`px-6 py-2.5 rounded-xl font-semibold text-white transition-all transform hover:scale-105 active:scale-95 shadow-lg
              ${
                !isFormValid || loading
                  ? "bg-gradient-to-r from-slate-400 to-slate-500 cursor-not-allowed"
                  : "bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:shadow-xl"
              }
            `}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Saving...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Save Expense
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(30px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        .animate-slideUp {
          animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
      `}</style>
    </div>
  );
}