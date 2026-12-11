import React from "react";
import { Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import DevotionalPage, { DevotionalBySlug } from "./pages/Devotional";
import Archive from "./pages/Archive";
import DevotionalAdmin from "./pages/Admin/DevotionalAdmin";
import Login from "./pages/Admin/Login";
import MainLayout from "./components/MainLayout";
import AuthLayout from "./components/AuthLayout";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminDashboard from "./pages/Admin/AdminDashboard";
import OurStory from "./pages/OurStory";
import Contact from "./pages/Contact";
import Give from "./pages/Give";
import ReadingPlans from "./pages/ReadingPlans";
import AdminReadingPlan from "./pages/Admin/AdminReadingPlan";
import PlanDetail from "./components/PlanDetail";
import PlanDay from "./components/PlanDay";
import AdminPromotions from "./pages/Admin/AdminPromotions";
import NotFound from "./components/NotFound";

const App = () => {
  return (
    <>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/devotionals/:slug" element={<DevotionalBySlug />} />
          <Route path="/devotional-today" element={<DevotionalPage />} />
          <Route path="/archive" element={<Archive />} />
          <Route path="/what-we-believe" element={<OurStory />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/donate" element={<Give />} />
          <Route path="/plans" element={<ReadingPlans />} />
          <Route path="/plans/:slug" element={<PlanDetail />} />
          <Route path="/plans/:slug/day/:day" element={<PlanDay />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route element={<Layout />}>
          <Route
            path="/admin/devotionals"
            element={
              <ProtectedRoute>
                <DevotionalAdmin />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/readingplans"
            element={
              <ProtectedRoute>
                <AdminReadingPlan />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/promotions"
            element={
              <ProtectedRoute>
                <AdminPromotions />
              </ProtectedRoute>
            }
          />
        </Route>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
        </Route>
      </Routes>
    </>
  );
};

export default App;
