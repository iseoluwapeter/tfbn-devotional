import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiGrid,
  FiBookOpen,
  FiLogOut,
  FiMenu,
  FiX,
  FiList,
  FiTag,
} from "react-icons/fi";
import { supabase } from "./supabaseClient";
// import { logo } from "../assets";
import { Logo_white } from "../assets";

const links = [
  { to: "/admin", label: "Dashboard", icon: FiGrid, end: true },
  { to: "/admin/devotionals", label: "Devotionals", icon: FiBookOpen },
  { to: "/admin/readingplans", label: "Reading Plans", icon: FiList },
  { to: "/admin/promotions", label: "Promotions", icon: FiTag },
]; // adjust paths to your routes

const NavContent = ({ onNavigate }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    onNavigate?.();
    navigate("/login"); // adjust to your login route
  };

  return (
    <div className="flex h-full flex-col">
      <div className="px-6 pb-5 pt-8">
        <img
          src={Logo_white}
          alt="FaithLife Logo"
          style={{ width: "80px", height: "auto" }}
        />
        {/* <p className="mt-2 text-sm text-blue-200">Admin</p> */}
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `relative flex items-center gap-3 rounded-xl px-4 py-3 text-base font-medium transition-colors ${
                isActive ? "text-[#0a2f63]" : "text-blue-100 hover:bg-white/10"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="active-pill"
                    className="absolute inset-0 rounded-xl bg-white"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <Icon size={20} className="relative" />
                <span className="relative">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-base font-medium text-blue-100 transition-colors hover:bg-white/10"
        >
          <FiLogOut size={20} />
          Logout
        </button>
      </div>
    </div>
  );
};

const Sidebar = () => {
  const [open, setOpen] = useState(false);
  const bg = "bg-gradient-to-b from-[#0a2f63] to-[#1a56b8] text-white";

  return (
    <>
      {/* Desktop sidebar */}
      <aside className={`fixed inset-y-0 left-0 hidden w-64 lg:block ${bg}`}>
        <NavContent />
      </aside>

      {/* Mobile top bar */}
      <header
        className={`fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between px-4 lg:hidden ${bg}`}
      >
        <img
          src={Logo_white}
          alt="FaithLife Logo"
          style={{ width: "40px", height: "auto" }}
        />
        <button
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="rounded-lg p-2 hover:bg-white/10"
        >
          <FiMenu size={24} />
        </button>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.aside
              className={`fixed inset-y-0 left-0 z-50 w-72 lg:hidden ${bg}`}
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.25 }}
            >
              <button
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="absolute right-4 top-6 rounded-lg p-2 hover:bg-white/10"
              >
                <FiX size={22} />
              </button>
              <NavContent onNavigate={() => setOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
