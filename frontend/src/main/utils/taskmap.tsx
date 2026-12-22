import DeleteForeverOutlinedIcon from "@mui/icons-material/DeleteForeverOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import EventOutlinedIcon from "@mui/icons-material/EventOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import { getcolor } from "@/static/getcolor";
import Box from "@mui/material/Box";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";

import type { ListTasks, Task } from "@/type";

interface Props {
  tasks: ListTasks;
  onDelete: (id: string | undefined) => void;
  onEdit: (task: Task) => void;
  filter: string;
  handlechange: (id: string, status: Task["status"]) => void;
  showAssignee?: boolean;
  canManageTask?: (task: Task) => boolean;
}

const STATUS_META: Record<string, { label: string; className: string }> = {
  pending: { label: "Pending", className: "status-pending" },
  "in process": { label: "In Process", className: "status-inprocess" },
  completed: { label: "Completed", className: "status-completed" },
};

export const Tasksmap: React.FC<Props> = ({
  tasks,
  onDelete,
  onEdit,
  filter,
  handlechange,
  showAssignee = false,
  canManageTask,
}) => {
  const formatDate = (date: string) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const filteredTasks = tasks.filter(
    (item) =>
      (item != null && item.status === filter) ||
      (item != null && filter === "all"),
  );

  return (
    <section className="Tasks-container">
      <div className="Block">
        {filteredTasks.map((item) => {
          const priorityStyle = getcolor(item.priority);
          const statusMeta = STATUS_META[item.status] || {
            label: item.status,
            className: "status-pending",
          };
          const editable = canManageTask ? canManageTask(item) : true;

          return (
            <article
              className={`task-card ${
                item.status === "completed" ? "completed" : ""
              }`}
              key={item.taskId || item.id}
              style={{
                borderLeftColor: priorityStyle.accent,
              }}
            >
              <header className="task-card-header">
                <span className={`status-pill ${statusMeta.className}`}>
                  <span className="status-dot" />
                  {statusMeta.label}
                </span>

                <span
                  className="priority-pill"
                  style={{
                    backgroundColor: priorityStyle.badgeBg,
                    color: priorityStyle.badgeText,
                  }}
                >
                  {priorityStyle.label}
                </span>
              </header>

              <div className="tasks">
                <h3 className="task-title">{item.title}</h3>
                <p className="task-description">{item.description}</p>

                <div className="task-dates">
                  {showAssignee && (
                    <span className="date-chip" title="Usuario asignado">
                      <PersonOutlineOutlinedIcon sx={{ fontSize: 14 }} />
                      {item.assignedName || item.assignedTo}
                    </span>
                  )}
                  <span className="date-chip" title="Fecha de creación">
                    <CalendarTodayOutlinedIcon sx={{ fontSize: 14 }} />
                    {formatDate(item.createdAt)}
                  </span>
                  <span className="date-chip date-due" title="Fecha límite">
                    <EventOutlinedIcon sx={{ fontSize: 14 }} />
                    {formatDate(item.dueDate)}
                  </span>
                </div>
              </div>

              {editable && (
                <footer className="btns">
                  <div className="check">
                    <Box sx={{ minWidth: 130 }}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Status</InputLabel>
                        <Select
                          name="status"
                          value={item.status}
                          label="Status"
                          onChange={(e) => {
                            handlechange(
                              item.taskId!,
                              e.target.value as Task["status"],
                            );
                          }}
                        >
                          <MenuItem value="pending">Pending</MenuItem>
                          <MenuItem value="in process">In Process</MenuItem>
                          <MenuItem value="completed">Completed</MenuItem>
                        </Select>
                      </FormControl>
                    </Box>
                  </div>

                  <div className="task-actions">
                    <button
                      type="button"
                      className="btn-card"
                      onClick={() => onEdit(item)}
                      aria-label="Editar tarea"
                      title="Editar"
                    >
                      <EditOutlinedIcon fontSize="small" />
                    </button>
                    <button
                      type="button"
                      className="btn-card btn-card-danger"
                      onClick={() => onDelete(item.taskId)}
                      aria-label="Eliminar tarea"
                      title="Eliminar"
                    >
                      <DeleteForeverOutlinedIcon fontSize="small" />
                    </button>
                  </div>
                </footer>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};
