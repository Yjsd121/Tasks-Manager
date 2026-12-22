import MailOutlineOutlinedIcon from "@mui/icons-material/MailOutlineOutlined";
import VpnKeyOutlinedIcon from "@mui/icons-material/VpnKeyOutlined";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Authlogin } from "../service/Auth.service.ts";
import { Modal } from "@/components/modal/modal.tsx";
import { ChangePass } from "./ChangePassword.tsx";
import {
  getDefaultRouteForRole,
  getDefaultRouteForUser,
  useUser,
} from "@/context/usercontext.tsx";

export function Formlogin() {
  const navigate = useNavigate();
  const { refreshUser } = useUser();

  const [showpass, setshowpass] = useState(false);
  // Estado para manejar mensajes de error genéricos del servidor
  const [errorMessage, setErrorMessage] = useState("");
  // Estado de carga para mejorar la UX y prevenir múltiples clicks
  const [isLoading, setIsLoading] = useState(false);
  const [firstlogin, setfirst] = useState(false);
  const [pendingRole, setPendingRole] = useState("");
  const [formData, setformData] = useState({
    email: "",
    password: "",
  });

  function handlechange(e: React.ChangeEvent<HTMLInputElement>) {
    setformData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Limpiamos el error al escribir de nuevo
    if (errorMessage) setErrorMessage("");
  }

  async function handlesubmit(e: React.FormEvent) {
    e.preventDefault();
    
    // Validación local simple
    if (!formData.email || !formData.password) {
      setErrorMessage("Por favor llena todos los campos");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");

    try {
      const getToken = await Authlogin(formData.email, formData.password);
      const token = await getToken.json();

      if (!getToken.ok) {
        // Mostramos el mensaje devuelto por el backend (puede ser de Zod o credenciales inválidas)
        setErrorMessage(token.message || "Error al iniciar sesión");
        setIsLoading(false);
        return;
      }
      
      const loggedUser = await refreshUser();

      if (!loggedUser) {
        setErrorMessage("Error al recuperar el perfil de usuario");
        setIsLoading(false);
        return;
      }

      if (loggedUser.firstLogin) {
        setPendingRole(loggedUser.role);
        setfirst(true);
      } else {
        navigate(getDefaultRouteForUser(loggedUser));
      }
    } catch {
      setErrorMessage("Error de conexión con el servidor");
    } finally {
      setIsLoading(false);
    }
  }

  async function handlePasswordChanged() {
    const updatedUser = await refreshUser();
    setfirst(false);
    navigate(
      updatedUser
        ? getDefaultRouteForUser(updatedUser)
        : getDefaultRouteForRole(pendingRole),
    );
  }

  function ShowPassword() {
    setshowpass(!showpass);
  }

  return (
    <div>
      <form className="login-container CardStyle" onSubmit={handlesubmit}>
        <div className="login">
          <label>User</label>
          <div className="input-style">
            <MailOutlineOutlinedIcon className="icon" />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handlechange}
              className="login-input"
              placeholder="email"
            />
          </div>
          <label>Password</label>
          <div className="input-style">
            <VpnKeyOutlinedIcon className="icon" />
            <input
              id="password"
              type={showpass ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handlechange}
              className="login-input"
              placeholder="password"
            />
          </div>
          {errorMessage && <p className="wrongpass" style={{ color: "red", textAlign: "center", marginTop: "10px" }}>{errorMessage}</p>}
        </div>
        <div
          className="show-pass-container"
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            gap: ".5rem",
          }}
        >
          <input type="checkbox" id="pass" onChange={ShowPassword} />
          <label htmlFor="pass" style={{ margin: 0, cursor: 'pointer' }}>Show password</label>
        </div>

        <button type="submit" className="primary-button" disabled={isLoading}>
          {isLoading ? "Iniciando..." : "Login"}
        </button>
      </form>
      {firstlogin && (
        <Modal>
          <ChangePass onSuccess={handlePasswordChanged} />
        </Modal>
      )}
    </div>
  );
}
