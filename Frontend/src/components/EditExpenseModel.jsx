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

export default function EditExpenseModal({ expense, onClose }) {
  const { editExpense, loadExpenses } = useExpenseStore();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    title: expense.title,
    category: expense.category,
    amount: expense.amount,
    expenseDate: expense.expenseDate?.slice(0, 10),
    paymentMethod: expense.paymentMethod,
    notes: expense.notes || "",
  });

  const isValid =
    form.title.trim() &&
    form.amount > 0 &&
    form.expenseDate &&
    form.paymentMethod;

  const submit = async () => {
    if (!isValid) {
      toast.error("Please fill all required fields");
      return;
    }

    try {
      setLoading(true);
      await editExpense(expense._id, form);
      await loadExpenses();
      toast.success("Expense updated");
      onClose();
    } catch {
      toast.error("Failed to update expense");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white w-[420px] p-6 rounded-2xl shadow-xl space-y-4">
        <h2 className="text-xl font-bold">Edit Expense</h2>

        <input
          className="border p-2 rounded w-full"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />

        <select
          className="border p-2 rounded w-full"
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
        >
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>

        <input
          type="number"
          className="border p-2 rounded w-full"
          value={form.amount}
          onChange={(e) =>
            setForm({ ...form, amount: Number(e.target.value) })
          }
        />

        <input
          type="date"
          className="border p-2 rounded w-full"
          value={form.expenseDate}
          onChange={(e) =>
            setForm({ ...form, expenseDate: e.target.value })
          }
        />

        <select
          className="border p-2 rounded w-full"
          value={form.paymentMethod}
          onChange={(e) =>
            setForm({ ...form, paymentMethod: e.target.value })
          }
        >
          {paymentMethods.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>

        <textarea
          className="border p-2 rounded w-full"
          value={form.notes}
          onChange={(e) =>
            setForm({ ...form, notes: e.target.value })
          }
        />

        <div className="flex justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            disabled={loading}
            className="border px-4 py-2 rounded"
          >
            Cancel
          </button>

          <button
            onClick={submit}
            disabled={!isValid || loading}
            className={`px-4 py-2 rounded text-white ${
              loading || !isValid
                ? "bg-blue-300 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {loading ? "Updating..." : "Update"}
          </button>
        </div>
      </div>
    </div>
  );
}
