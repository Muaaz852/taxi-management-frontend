import { useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Layout from "../components/Layout/Layout";
import { ProtectedRoute } from "./ProtectedRoute";
import { Dashboard } from "../pages/Dashboard";
import { Users } from "../pages/Users";
import { Shifts } from "../pages/Shifts/Shifts";
import { Rides } from "../pages/Rides";
import { Shift } from "../pages/Shift/Shift";
import { LoginPage } from "../pages/Login/LoginPage";
import { ResetPassword } from "../pages/ResetPassword/ResetPassword";
import useAuth from "../hooks/useAuth";
import { Logs } from "../pages/Log/Logs";

export const Router = () => {
  const { isAuthenticated, setIsAuthenticated } = useAuth();
  const location = useLocation();
  const storedUser = localStorage.getItem("user");
  useEffect(() => {
    if (storedUser) {
      const user = JSON.parse(storedUser);
      if (user) {
        setIsAuthenticated(true);
      }
    }
    if (!storedUser) {
      setIsAuthenticated(false);
    }
  }, [isAuthenticated]);

  return (
    <Routes>
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to={location.state?.from || "/"} replace />
          ) : (
            <LoginPage />
          )
        }
      />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <Layout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/rides" element={<Rides />} />
                <Route path="/shifts" element={<Shifts />} />
                <Route path="/users" element={<Users />} />
                <Route path="/shift/:id" element={<Shift />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/logs" element={<Logs />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
};
