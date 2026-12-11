import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

const Layout = () => {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 bg-gray-100 px-4 pb-4 pt-20 lg:ml-64 lg:pt-4">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
