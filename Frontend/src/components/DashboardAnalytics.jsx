import { useEffect, useState } from "react";
import { getExpenseSummary } from "../services/expenseService";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

const COLORS = ["#6366f1", "#22c55e", "#f97316", "#ef4444", "#06b6d4"];

export default function DashboardAnalytics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    loadSummary();
  }, []);

  const loadSummary = async () => {
    const res = await getExpenseSummary();
    setData(res.data);
  };

  if (!data) {
    return (
      <div className="bg-white p-6 rounded-xl shadow">
        Loading analytics...
      </div>
    );
  }

  const pieData = data.categoryBreakdown.map((c) => ({
    name: c._id,
    value: c.total,
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Summary Cards */}
      <div className="bg-white p-6 rounded-xl shadow">
        <p className="text-slate-500">Total Expense</p>
        <p className="text-3xl font-bold text-red-600">
          ₹{data.totalExpense}
        </p>
      </div>

      <div className="bg-white p-6 rounded-xl shadow">
        <p className="text-slate-500">This Month Expense</p>
        <p className="text-3xl font-bold text-orange-500">
          ₹{data.monthlyExpense}
        </p>
      </div>

      <div className="bg-white p-6 rounded-xl shadow">
        <p className="text-slate-500">Categories</p>
        <p className="text-3xl font-bold text-blue-600">
          {data.categoryBreakdown.length}
        </p>
      </div>

      {/* Expense Category Pie */}
      <div className="bg-white p-6 rounded-xl shadow lg:col-span-2">
        <h2 className="text-lg font-bold mb-4">
          Expense by Category
        </h2>

        {pieData.length === 0 ? (
          <p className="text-slate-500">No expense data</p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                outerRadius={110}
                label
              >
                {pieData.map((_, i) => (
                  <Cell
                    key={i}
                    fill={COLORS[i % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Insight */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-600 text-white p-6 rounded-xl shadow">
        <h3 className="text-lg font-semibold mb-2">
          Insight
        </h3>
        <p className="text-sm opacity-90">
          Track where most of your money is going and
          reduce unnecessary expenses to increase profit.
        </p>
      </div>
    </div>
  );
}
