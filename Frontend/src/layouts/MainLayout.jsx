import React from "react";
import Sidebar from "../components/Sidebar";

function MainLayout({ children }) {
  return (
    <div className="flex">
      <Sidebar />

      <div className="ml-64 w-full p-0 bg-gray-100 min-h-screen">
        {children}
      </div>
    </div>
  );
}

export default MainLayout;
