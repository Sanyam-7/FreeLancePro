import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { useEffect, useState } from "react";
import { getInvoices } from "../services/invoiceService";

const COLORS = ["#22c55e", "#f97316", "#ef4444"];

export default function InvoiceStatusChart() {
  const [data, setData] = useState([]);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const res = await getInvoices();

    const stats = { paid: 0, pending: 0, overdue: 0 };

    res.data.forEach((inv) => {
      if (inv.status === "paid") stats.paid++;
      else if (inv.status === "overdue") stats.overdue++;
      else stats.pending++;
    });

    setData([
      { name: "Paid", value: stats.paid },
      { name: "Pending", value: stats.pending },
      { name: "Overdue", value: stats.overdue },
    ]);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow">
      <h2 className="text-lg font-bold mb-4">
        Invoice Status
      </h2>

      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie data={data} dataKey="value" label>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
