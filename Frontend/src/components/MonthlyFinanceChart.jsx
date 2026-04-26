import { LineChart, Line, XAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useEffect, useState } from "react";
import { getInvoices } from "../services/invoiceService";
import { getExpenses } from "../services/expenseService";

const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export default function MonthlyFinanceChart() {
  const [data, setData] = useState([]);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const inv = await getInvoices();
    const exp = await getExpenses();

    const result = months.map((m, idx) => {
      const income = inv.data
        .filter(i => new Date(i.createdAt).getMonth() === idx && i.status === "paid")
        .reduce((s, i) => s + i.totalAmount, 0);

      const expense = exp.data
        .filter(e => new Date(e.expenseDate).getMonth() === idx)
        .reduce((s, e) => s + e.amount, 0);

      return { month: m, income, expense };
    });

    setData(result);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow">
      <h2 className="text-lg font-bold mb-4">
        Monthly Revenue vs Expense
      </h2>

      <ResponsiveContainer width="100%" height={350}>
        <LineChart data={data}>
          <XAxis dataKey="month" />
          <Tooltip />
          <Line type="monotone" dataKey="income" stroke="#22c55e" strokeWidth={3} />
          <Line type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={3} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
