import type { listUser, User } from "@/type";
import DeleteForeverOutlinedIcon from "@mui/icons-material/DeleteForeverOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";

interface Props {
  users: listUser;
  canEdit: boolean;
  canDelete: boolean;
  onEdit: (user: User) => void;
  onDelete: (id: string) => void;
}

export const UsersTable: React.FC<Props> = ({
  users,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
}) => {
  const showActions = canEdit || canDelete;

  return (
    <section className="table-container ">
      <table className="users-table CardStyle">
        <thead>
          <tr>
            <th>User</th>
            <th>Rol</th>
            <th>Asigned</th>
            <th>Completed</th>
            <th>Progress</th>
            {showActions && <th>Action</th>}
          </tr>
        </thead>

        <tbody>
          {users.map((user) => {
            const progress =
              user.assigned_tasks === 0
                ? 0
                : Math.round(
                    (user.completed_tasks / user.assigned_tasks) * 100,
                  );

            return (
              <tr key={user.Client_id}>
                <td>{user.User_names}</td>
                <td>
                  <span className={`role ${user.Role}`}>{user.Role}</span>
                </td>
                <td>{user.assigned_tasks}</td>
                <td>{user.completed_tasks}</td>
                <td>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "1rem",
                    }}
                  >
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
                    {progress}%
                  </div>
                </td>
                {showActions && (
                  <td
                    style={{
                      display: "flex",
                      gap: ".5rem",
                    }}
                  >
                    {canEdit && (
                      <button
                        type="button"
                        className="btn-card"
                        onClick={() => {
                          onEdit(user);
                        }}
                      >
                        <EditOutlinedIcon fontSize="small" />
                      </button>
                    )}
                    {canDelete && (
                      <button
                        type="button"
                        className="btn-card btn-card-danger"
                        onClick={() => {
                          onDelete(user.Client_id);
                        }}
                      >
                        <DeleteForeverOutlinedIcon fontSize="small" />
                      </button>
                    )}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
};
