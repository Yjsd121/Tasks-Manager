import { Formlogin } from "./Forms/loginform.tsx";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import { useTheme } from "@/context/ThemeContext";
import "./login.css";

export function Login() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <main className="principal">
      <button
        type="button"
        className="login-theme-btn"
        onClick={toggleTheme}
        aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
      >
        {isDark ? (
          <LightModeOutlinedIcon fontSize="small" />
        ) : (
          <DarkModeOutlinedIcon fontSize="small" />
        )}
        <span>{isDark ? "Modo claro" : "Modo oscuro"}</span>
      </button>

      <div className="logo-container">
        <img style={{ width: "48px" }} src="/TasksIcon.png" alt="Tasks Manager" />
      </div>

      <div className="login-heading">
        <h2>Tasks Manager</h2>
        <p>Inicia sesión para gestionar tus tareas</p>
      </div>

      <Formlogin />
    </main>
  );
}
