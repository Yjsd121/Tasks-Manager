import { NavLink, useNavigate } from "react-router-dom";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import "./barnav.css";
import { API_URL } from "@/service/Api";
import { useUser } from "@/context/usercontext";
import { useTheme } from "@/context/ThemeContext";
import { Logout } from "@/utils/Logout";

export function Barnav() {
  const navigate = useNavigate();
  const { user, clearUser } = useUser();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  const avatarSrc = user?.img
    ? `${API_URL}/uploads/${user.img}`
    : "/UserDefault.png";

  return (
    <header className="barnav">
      <div className="logo">
        <NavLink className="brand-link" to="/tasksview">
          <img className="icon" src="/TasksIcon.png" alt="Logo" />
          <span>Tasks Manager</span>
        </NavLink>
      </div>

      <div className="links">
        <NavLink className="link" to="/tasksview">
          <AssignmentOutlinedIcon fontSize="small" />
          <span>Tasks</span>
        </NavLink>

        <button
          type="button"
          onClick={toggleTheme}
          className="link icon-only"
          aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
          title={isDark ? "Modo claro" : "Modo oscuro"}
        >
          {isDark ? (
            <LightModeOutlinedIcon fontSize="small" />
          ) : (
            <DarkModeOutlinedIcon fontSize="small" />
          )}
        </button>

        <div className="user-pill">
          <img
            className="user-avatar"
            src={avatarSrc}
            alt={user?.name || "Usuario"}
          />
          <span>{user?.name || "Usuario"}</span>
        </div>

        <button
          type="button"
          onClick={() => {
            void Logout(navigate, clearUser);
          }}
          className="link logout-link"
        >
          <LogoutOutlinedIcon fontSize="small" />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}
