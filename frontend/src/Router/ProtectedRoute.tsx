import type { ReactNode } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import CircularProgress from "@mui/material/CircularProgress";
import {
  getDefaultRouteForUser,
  normalizeRole,
  useUser,
} from "@/context/usercontext";
import { Logout } from "@/utils/Logout";

interface ProtectedRouteProps {
  allowedRoles?: string[];
  requiredPermission?: string;
  requiredAnyPermission?: string[];
  children: ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  allowedRoles,
  requiredPermission,
  requiredAnyPermission,
  children,
}) => {
  const { user, loading, hasPermission, clearUser } = useUser();
  const location = useLocation();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
        }}
      >
        <CircularProgress color="primary" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  let hasAccess = true;

  if (allowedRoles && allowedRoles.length > 0) {
    const normalizedAllowed = allowedRoles.map((role) => normalizeRole(role));
    const userRole = normalizeRole(user.role);
    if (!normalizedAllowed.includes(userRole)) {
      hasAccess = false;
    }
  }

  if (hasAccess && requiredPermission && !hasPermission(requiredPermission)) {
    hasAccess = false;
  }

  if (
    hasAccess &&
    requiredAnyPermission &&
    requiredAnyPermission.length > 0 &&
    !requiredAnyPermission.some((code) => hasPermission(code))
  ) {
    hasAccess = false;
  }

  if (!hasAccess) {
    const fallbackRoute = getDefaultRouteForUser(user);
    if (fallbackRoute !== location.pathname) {
      return <Navigate to={fallbackRoute} replace />;
    }

    return (
      <main
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          gap: "16px",
          padding: "24px",
        }}
      >
        <div
          className="CardStyle"
          style={{
            padding: "28px 32px",
            maxWidth: "420px",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          <h2>Sin permisos para esta vista</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
            Tu rol actual (<strong>{user.role}</strong>) no tiene acceso a esta
            sección. Contacta al administrador.
          </p>
          <button
            type="button"
            className="primary-button"
            style={{ height: "40px", marginTop: "8px" }}
            onClick={() => void Logout(navigate, clearUser)}
          >
            Cerrar sesión
          </button>
        </div>
      </main>
    );
  }

  return <>{children}</>;
};
