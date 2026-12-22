import { NavLink, useNavigate } from "react-router-dom";
import "./SideBar.css";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import PeopleOutlineOutlinedIcon from "@mui/icons-material/PeopleOutlineOutlined";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import AdminPanelSettingsOutlinedIcon from "@mui/icons-material/AdminPanelSettingsOutlined";
import { Logout } from "@/utils/Logout";
import { useUser } from "@/context/usercontext";
import { useTheme } from "@/context/ThemeContext";

export function SideBar() {
  const navigate = useNavigate();
  const { clearUser, hasPermission } = useUser();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  const canViewDashboard = hasPermission("dashboard:view");
  const canViewUsers = hasPermission("users:read");
  const canViewTasks =
    hasPermission("tasks:read_own") || hasPermission("tasks:read_all");
  const canManageAccess = hasPermission("access:manage");

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <img className="icon" src="/TasksIcon.png" alt="Logo" />
        <h3>Task Manager</h3>
      </div>

      <div className="sidebar-theme">
        <button
          type="button"
          className="theme-toggle-btn"
          onClick={toggleTheme}
          aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
        >
          <span className="theme-toggle-info">
            {isDark ? (
              <LightModeOutlinedIcon fontSize="small" />
            ) : (
              <DarkModeOutlinedIcon fontSize="small" />
            )}
            <span className="theme-toggle-label">
              {isDark ? "Modo claro" : "Modo oscuro"}
            </span>
          </span>
          <span className={`theme-pill ${isDark ? "is-dark" : ""}`}>
            <span className="theme-pill-thumb" />
          </span>
        </button>
      </div>

      <nav className="sidebar-nav">
        {canViewDashboard && (
          <NavLink to="/AdminView/Dashboard">
            <DashboardOutlinedIcon fontSize="small" />
            <span>Statistics</span>
          </NavLink>
        )}
        {canViewUsers && (
          <NavLink to="/AdminView/User">
            <PeopleOutlineOutlinedIcon fontSize="small" />
            <span>Users</span>
          </NavLink>
        )}
        {canViewTasks && (
          <NavLink to="/AdminView/Mytasks">
            <AssignmentOutlinedIcon fontSize="small" />
            <span>Tasks</span>
          </NavLink>
        )}
        {canManageAccess && (
          <NavLink to="/AdminView/Access">
            <AdminPanelSettingsOutlinedIcon fontSize="small" />
            <span>Niveles de Acceso</span>
          </NavLink>
        )}
      </nav>

      <div className="sidebar-footer">
        <button
          type="button"
          onClick={() => {
            void Logout(navigate, clearUser);
          }}
          className="btn-logout"
        >
          <LogoutOutlinedIcon fontSize="small" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
