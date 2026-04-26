import React from "react";
import { NavLink } from "react-router-dom";

import {
  FiHome,
  FiUsers,
  FiClipboard,
  FiFileText,
  FiRepeat,
  FiDollarSign,
  FiPieChart,
  FiSettings,
  FiCreditCard,
  FiClock,
} from "react-icons/fi";

function Sidebar() {
  const menu = [
    { name: "Dashboard", icon: <FiHome />, path: "/home" },
    { name: "Clients", icon: <FiUsers />, path: "/clients" },
    { name: "Work Dashboard", icon: <FiClipboard />, path: "/work" },
    { name: "Time Tracking", icon: <FiClock />, path: "/time-tracking" },
    { name: "Invoices", icon: <FiFileText />, path: "/invoices" },
    { name: "Expenses", icon: <FiCreditCard />, path: "/expenses" },
    { name: "Subscriptions", icon: <FiRepeat />, path: "/subscriptions" },
    { name: "Payments", icon: <FiDollarSign />, path: "/payments" },
    { name: "Reports", icon: <FiPieChart />, path: "/reports" },
    { name: "Settings", icon: <FiSettings />, path: "/paymentSetting" },
  ];

  return (
    <div className="w-64 h-screen bg-gradient-to-b from-indigo-600 to-purple-700 text-white px-6 py-8 shadow-xl fixed">
      <h1 className="text-2xl font-extrabold mb-10 tracking-wide">
        Freelance<span className="text-yellow-300">Pro</span>
      </h1>

      <div className="flex flex-col gap-4">
        {menu.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 p-3 rounded-xl transition-all cursor-pointer 
              ${isActive ? "bg-white bg-opacity-20 shadow-lg" : "hover:bg-white hover:bg-opacity-10"}`
            }
          >
            <span className="text-xl">{item.icon}</span>
            <span className="text-md font-medium">{item.name}</span>
          </NavLink>
        ))}
      </div>
    </div>
  );
}

export default Sidebar;