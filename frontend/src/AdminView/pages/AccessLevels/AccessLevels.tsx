import { useEffect, useMemo, useState } from "react";
import CircularProgress from "@mui/material/CircularProgress";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { SideBar } from "@/AdminView/components/SideBar/SideBar";
import { API_URL } from "@/service/Api";
import { useUser } from "@/context/usercontext";
import "./AccessLevels.css";

interface PermissionDef {
  code: string;
  label: string;
  module: string;
  description: string;
}

interface AccessMatrixData {
  roles: string[];
  permissions: PermissionDef[];
  matrix: Record<string, Record<string, boolean>>;
}

const ROLE_LABELS: Record<string, string> = {
  admin: "Admin",
  supervisor: "Supervisor",
  employee: "Employee",
};

export function AccessLevels() {
  const { refreshUser } = useUser();
  const [data, setData] = useState<AccessMatrixData | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  useEffect(() => {
    async function loadMatrix() {
      try {
        const res = await fetch(`${API_URL}/Access/matrix`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        });

        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.message || "Error al cargar matriz de permisos");
        }
        setData(json.data);
      } catch (err: unknown) {
        setFeedback({
          type: "error",
          message:
            err instanceof Error
              ? err.message
              : "No se pudieron cargar los niveles de acceso",
        });
      } finally {
        setLoading(false);
      }
    }

    void loadMatrix();
  }, []);

  const groupedByModule = useMemo(() => {
    if (!data) return [];
    const map = new Map<string, PermissionDef[]>();
    for (const perm of data.permissions) {
      const list = map.get(perm.module) || [];
      list.push(perm);
      map.set(perm.module, list);
    }
    return Array.from(map.entries());
  }, [data]);

  async function handleToggle(
    role: string,
    permissionCode: string,
    currentValue: boolean,
  ) {
    if (role === "admin" && permissionCode === "access:manage") return;

    const key = `${role}:${permissionCode}`;
    setSavingKey(key);
    setFeedback(null);

    try {
      const res = await fetch(`${API_URL}/Access/matrix`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          role,
          permissionCode,
          granted: !currentValue,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "No se pudo actualizar el permiso");
      }

      setData(json.data);
      await refreshUser();
      setFeedback({
        type: "success",
        message: "Permiso actualizado correctamente.",
      });
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Error al guardar el cambio de permiso",
      });
    } finally {
      setSavingKey(null);
    }
  }

  return (
    <section className="AdminView-container">
      <SideBar />
      <main className="admin-content">
        <section className="header-card CardStyle">
          <div className="title">
            <h2>Niveles de Acceso</h2>
            <p>
              Configura qué acciones puede realizar cada rol. Los cambios se
              aplican en tiempo real en el backend y la interfaz.
            </p>
          </div>
        </section>

        {feedback && (
          <div className={`access-feedback ${feedback.type}`}>
            {feedback.message}
          </div>
        )}

        {loading && (
          <div className="access-loading">
            <CircularProgress color="primary" />
          </div>
        )}

        {!loading && data && (
          <div className="access-modules">
            {groupedByModule.map(([moduleName, perms]) => (
              <section key={moduleName} className="access-module CardStyle">
                <header className="access-module-header">
                  <h3>{moduleName}</h3>
                </header>

                <div className="access-table-wrap">
                  <table className="access-table">
                    <thead>
                      <tr>
                        <th>Permiso</th>
                        {data.roles.map((role) => (
                          <th key={role} className="role-col">
                            <span className={`role ${role}`}>
                              {ROLE_LABELS[role] || role}
                            </span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {perms.map((perm) => (
                        <tr key={perm.code}>
                          <td>
                            <div className="perm-info">
                              <span className="perm-label">{perm.label}</span>
                              <span className="perm-desc">
                                {perm.description}
                              </span>
                            </div>
                          </td>
                          {data.roles.map((role) => {
                            const checked = Boolean(
                              data.matrix[role]?.[perm.code],
                            );
                            const isLocked =
                              role === "admin" && perm.code === "access:manage";
                            const isSaving =
                              savingKey === `${role}:${perm.code}`;

                            return (
                              <td key={role} className="role-col">
                                {isLocked ? (
                                  <span
                                    className="perm-locked"
                                    title="Protegido para evitar bloqueo del administrador"
                                  >
                                    <LockOutlinedIcon sx={{ fontSize: 16 }} />
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    role="switch"
                                    aria-checked={checked}
                                    aria-label={`${perm.label} para ${role}`}
                                    disabled={isSaving}
                                    onClick={() =>
                                      void handleToggle(
                                        role,
                                        perm.code,
                                        checked,
                                      )
                                    }
                                    className={`access-switch ${
                                      checked ? "is-on" : ""
                                    }`}
                                  >
                                    <span className="access-switch-thumb" />
                                  </button>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            ))}
          </div>
        )}
      </main>
    </section>
  );
}
