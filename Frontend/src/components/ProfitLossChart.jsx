import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useEffect, useState } from "react";
import { getInvoices } from "../services/invoiceService";
import { getExpenseSummary } from "../services/expenseService";

export default function ProfitLossChart() {
  const [data, setData] = useState([]);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const invoices = await getInvoices();
    const expense = await getExpenseSummary();

    const income = invoices.data
      .filter(i => i.status === "paid")
      .reduce((s, i) => s + i.totalAmount, 0);

    const expenseTotal = expense.data.totalExpense;
    const profit = income - expenseTotal;

    setData([
      { name: "Income", value: income },
      { name: "Expense", value: expenseTotal },
      { name: "Profit", value: profit },
    ]);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow">
      <h2 className="text-lg font-bold mb-4">
        Income vs Expense
      </h2>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <XAxis dataKey="name" />
          <Tooltip />
          <Bar dataKey="value" fill="#6366f1" radius={[6,6,0,0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
