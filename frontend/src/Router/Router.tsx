import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Login } from "../login/login.tsx";
import { Viewtask } from "../main/Viewtask.tsx";
import { AdminView } from "@/AdminView/pages/UserView/AdminView";
import { Dashboard } from "@/AdminView/pages/Dashboard/Dashboard";
import { Mytasks } from "../AdminView/pages/Mytasks/Mytasks.tsx";
import { AccessLevels } from "@/AdminView/pages/AccessLevels/AccessLevels";
import { ProtectedRoute } from "./ProtectedRoute.tsx";

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route
          path="/tasksview"
          element={
            <ProtectedRoute allowedRoles={["employee"]}>
              <Viewtask />
            </ProtectedRoute>
          }
        />
        <Route path="/AdminView">
          <Route
            path="User"
            element={
              <ProtectedRoute requiredPermission="users:read">
                <AdminView />
              </ProtectedRoute>
            }
          />
          <Route
            path="Dashboard"
            element={
              <ProtectedRoute requiredPermission="dashboard:view">
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="Mytasks"
            element={
              <ProtectedRoute
                requiredAnyPermission={["tasks:read_own", "tasks:read_all"]}
              >
                <Mytasks />
              </ProtectedRoute>
            }
          />
          <Route
            path="Access"
            element={
              <ProtectedRoute requiredPermission="access:manage">
                <AccessLevels />
              </ProtectedRoute>
            }
          />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
