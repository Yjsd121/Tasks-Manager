import { API_URL } from "@/service/Api";
import { type ListMini } from "@/type";

interface Props {
  data: ListMini;
}

export const MinicardMpa: React.FC<Props> = ({ data }) => {
  return data.map((user) => {
    const progress =
      Number(user.asignadas) === 0
        ? 0
        : Math.round((Number(user.completed) / Number(user.asignadas)) * 100);
    const avatarSrc = user.Img_rute
      ? `${API_URL}/uploads/${user.Img_rute}`
      : "/UserDefault.png";

    return (
      <div key={user.id} className="minicard CardStyle">
        <img className="icon" src={avatarSrc} alt={user.nombre} />
        <div style={{ width: "100%" }}>
          <div className="tiitle-tasks">
            <p>{user.nombre}</p>
            <span>{progress}%</span>
          </div>
          <div className="progress-container">
            <div
              className="progress-bar"
              style={{
                width: `${progress}%`,
                backgroundColor:
                  progress < 30
                    ? "var(--danger)"
                    : progress < 60
                      ? "var(--warning)"
                      : "var(--success)",
              }}
            />
          </div>
          <div className="tasks-cont">
            <p>{user.asignadas} asignadas</p>
            <p style={{ color: "var(--success)" }}>{user.completed} completadas</p>
            <p style={{ color: "var(--warning)" }}>{user.pending} pendientes</p>
          </div>
        </div>
      </div>
    );
  });
};
