import { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { useExpenseStore } from "../store/useExpenseStore";
import { FaPlus, FaEdit, FaTrash, FaSearch, FaFilter, FaChartPie } from "react-icons/fa";
import toast from "react-hot-toast";
import AddExpenseModal from "../components/AddExpenseModal";
import ExpenseCategoryPie from "../components/ExpenseCategoryPie";
import MonthlyExpenseBar from "../components/MonthlyExpenseBar";
import EditExpenseModal from "../components/EditExpenseModel";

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

export default function Expenses() {
  const { expenses, loadExpenses, removeExpense } = useExpenseStore();
  const [showAdd, setShowAdd] = useState(false);
  const [category, setCategory] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [editExpense, setEditExpense] = useState(null);
  const itemsPerPage = 10;

  useEffect(() => {
    loadExpenses(category ? { category } : {});
  }, [category]);

  // Filter expenses based on search and payment method
  const filteredExpenses = expenses.filter((expense) => {
    const matchesSearch = expense.title
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesPayment = paymentMethod
      ? expense.paymentMethod === paymentMethod
      : true;
    return matchesSearch && matchesPayment;
  });

  // Calculate pagination
  const totalPages = Math.ceil(filteredExpenses.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentExpenses = filteredExpenses.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, category, paymentMethod]);

  // Calculate total amount
  const totalAmount = filteredExpenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  );

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this expense?")) {
      await removeExpense(id);
      loadExpenses();
      toast.success("Expense deleted successfully");
    }
  };

  const clearFilters = () => {
    setCategory("");
    setPaymentMethod("");
    setSearchQuery("");
  };

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header with Stats */}
        <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 rounded-2xl p-8 text-white shadow-xl">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-4xl font-bold mb-2">Expenses Dashboard</h1>
              <p className="text-purple-100">
                Track and manage your business expenses
              </p>
            </div>
            <button
              onClick={() => setShowAdd(true)}
              className="flex items-center gap-2 bg-white text-indigo-600 px-6 py-3 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all"
            >
              <FaPlus /> Add Expense
            </button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-3 gap-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <p className="text-purple-100 text-sm">Total Expenses</p>
              <p className="text-3xl font-bold mt-1">{filteredExpenses.length}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <p className="text-purple-100 text-sm">Total Amount</p>
              <p className="text-3xl font-bold mt-1">₹{totalAmount.toLocaleString()}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <p className="text-purple-100 text-sm">This Month</p>
              <p className="text-3xl font-bold mt-1">
                {
                  filteredExpenses.filter(
                    (e) =>
                      new Date(e.expenseDate).getMonth() ===
                      new Date().getMonth()
                  ).length
                }
              </p>
            </div>
          </div>
        </div>

        {/* Analytics Charts Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center gap-2 text-slate-700 font-semibold mb-6">
            <FaChartPie className="text-indigo-600" />
            <span>Expense Analytics</span>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ExpenseCategoryPie expenses={expenses} />
            <MonthlyExpenseBar expenses={expenses} />
          </div>
        </div>

        {/* Filters Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 space-y-4">
          <div className="flex items-center gap-2 text-slate-700 font-semibold mb-4">
            <FaFilter className="text-indigo-600" />
            <span>Filters & Search</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative md:col-span-2">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search expenses by title..."
                className="w-full pl-10 pr-4 py-3 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Category Filter */}
            <select
              className="px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all bg-white"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            {/* Payment Method Filter */}
            <select
              className="px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all bg-white"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <option value="">All Payment Methods</option>
              {paymentMethods.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {/* Active Filters & Clear */}
          {(category || paymentMethod || searchQuery) && (
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-sm text-slate-600">Active filters:</span>
              {category && (
                <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm font-medium">
                  Category: {category}
                </span>
              )}
              {paymentMethod && (
                <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-medium">
                  Payment: {paymentMethod}
                </span>
              )}
              {searchQuery && (
                <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                  Search: "{searchQuery}"
                </span>
              )}
              <button
                onClick={clearFilters}
                className="text-sm text-red-600 hover:text-red-700 font-medium underline"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>

        {/* Table */}
        <div className="bg-white shadow-xl rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-slate-50 to-slate-100">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                    Title
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-slate-700">
                    Category
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-slate-700">
                    Payment Method
                  </th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700">
                    Amount
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-slate-700">
                    Date
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-slate-700">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                {currentExpenses.map((e, index) => (
                  <tr
                    key={e._id}
                    className="hover:bg-indigo-50/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-semibold text-slate-800">{e.title}</p>
                        {e.notes && (
                          <p className="text-sm text-slate-500 mt-1 line-clamp-1">
                            {e.notes}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                        {e.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
                        {e.paymentMethod}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="font-bold text-red-600 text-lg">
                        ₹{e.amount.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center text-slate-600">
                      {new Date(e.expenseDate).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-3">
                       <button
                            className="text-blue-600"
                            onClick={() => setEditExpense(e)}
                        >
                            <FaEdit />
                        </button>

                        <button
                            className="text-red-600"
                            onClick={async () => {
                            if (!confirm("Delete this expense?")) return;
                            await removeExpense(e._id);
                            await loadExpenses();
                            toast.success("Expense deleted");
                            }}
                        >
                            <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {currentExpenses.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center py-16">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center">
                          <FaSearch className="text-slate-400 text-3xl" />
                        </div>
                        <p className="text-slate-500 text-lg font-medium">
                          No expenses found
                        </p>
                        <p className="text-slate-400 text-sm">
                          Try adjusting your filters or add a new expense
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="bg-slate-50 px-6 py-4 border-t border-slate-200">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-600">
                  Showing {startIndex + 1} to{" "}
                  {Math.min(endIndex, filteredExpenses.length)} of{" "}
                  {filteredExpenses.length} expenses
                </p>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-4 py-2 border-2 border-slate-300 rounded-lg font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    Previous
                  </button>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                      (page) => (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`w-10 h-10 rounded-lg font-semibold transition-all ${
                            currentPage === page
                              ? "bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-lg"
                              : "bg-white border-2 border-slate-300 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          {page}
                        </button>
                      )
                    )}
                  </div>

                  <button
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 border-2 border-slate-300 rounded-lg font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Add Modal */}
        {showAdd && <AddExpenseModal onClose={() => setShowAdd(false)} />}
        {editExpense && (
            <EditExpenseModal
                expense={editExpense}
                onClose={() => setEditExpense(null)}
            />
        )}
                </div>
    </MainLayout>
  );
}