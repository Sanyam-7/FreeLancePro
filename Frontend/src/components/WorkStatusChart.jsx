import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function WorkStatusChart({ work }) {
  const data = [
    {
      name: "Todo",
      value: work.filter((w) => w.status === "Todo").length,
    },
    {
      name: "In Progress",
      value: work.filter((w) => w.status === "In Progress").length,
    },
    {
      name: "Completed",
      value: work.filter((w) => w.status === "Completed").length,
    },
  ];

  const COLORS = ["#f59e0b", "#3b82f6", "#10b981"];

  // If no work exists
  if (work.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow p-6 text-center text-slate-500">
        No work data to display 📊
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 h-full">
      <h2 className="text-xl font-bold mb-4">Work Status Overview</h2>

      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={5}
          >
            {data.map((_, index) => (
              <Cell key={index} fill={COLORS[index]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div className="flex justify-center gap-6 mt-4">
        {data.map((d, i) => (
          <div key={d.name} className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: COLORS[i] }}
            />
            <span className="text-sm text-slate-600">
              {d.name} ({d.value})
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
