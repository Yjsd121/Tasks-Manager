import { useState } from "react";
import { changefirstPass } from "../service/Auth.service";

interface ChangePassProps {
  onSuccess?: () => void;
}

export const ChangePass: React.FC<ChangePassProps> = ({ onSuccess }) => {
  const [showpass, setshowpass] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setformData] = useState({
    Password: "",
    confirmPass: "",
  });

  const hasPassword = formData.Password.trim().length > 0;
  const SamePass = hasPassword && formData.Password === formData.confirmPass;

  function ShowPassword() {
    setshowpass(!showpass);
  }

  function handlechange(e: React.ChangeEvent<HTMLInputElement>) {
    setformData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (errorMessage) setErrorMessage("");
  }

  async function handlesubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!SamePass) {
      setErrorMessage("Las contraseñas deben coincidir y no estar vacías");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");
    try {
      const response = await changefirstPass(formData);
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setErrorMessage(data?.message || "No se pudo actualizar la contraseña");
        return;
      }

      onSuccess?.();
    } catch {
      setErrorMessage("Error de conexión con el servidor");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form className="login-container" onSubmit={handlesubmit}>
      <section>
        <h2>Change Password</h2>
        <p>change your password to continue</p>
      </section>

      <section className="login">
        <label>Password</label>
        <div className="input-style">
          <input
            type={showpass ? "text" : "password"}
            className="login-input"
            placeholder="Password"
            name="Password"
            onChange={handlechange}
            value={formData.Password}
            required
          />
        </div>

        <label>Confirm password</label>
        <div className="input-style">
          <input
            type={showpass ? "text" : "password"}
            className="login-input"
            placeholder="Confirm Password"
            name="confirmPass"
            onChange={handlechange}
            value={formData.confirmPass}
            required
          />
        </div>
        {errorMessage && (
          <p className="wrongpass" style={{ color: "red", textAlign: "center", marginTop: "10px" }}>
            {errorMessage}
          </p>
        )}
      </section>

      <div
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: ".5rem",
        }}
      >
        <input type="checkbox" id="change-pass-toggle" onChange={ShowPassword} />
        <label htmlFor="change-pass-toggle" style={{ margin: 0, cursor: "pointer" }}>
          Show password
        </label>
      </div>

      {hasPassword && (
        SamePass ? (
          <div className="Same">Same</div>
        ) : (
          <div className="NotSame">Not Same</div>
        )
      )}

      <button type="submit" disabled={!SamePass || isLoading} className="primary-button">
        {isLoading ? "Updating..." : "Confirm"}
      </button>
    </form>
  );
};
