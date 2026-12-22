import * as React from "react";
import Box from "@mui/material/Box";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";

import { type SelectChangeEvent } from "@mui/material/Select";

import "./AddTaskform.css";
import { type Task } from "../../type";
import { API_URL } from "@/service/Api";
import { useUser } from "@/context/usercontext";

interface Props {
  task: Task | null;
  onCancel: () => void;
  onSave: (task: Task) => void;
}

const initialTask: Task = {
  title: "",
  description: "",
  priority: "",
  assignedTo: "",
  createdAt: "",
  dueDate: "",
  status: "pending",
};

function formatDateInput(date?: string) {
  if (!date) return "";
  return String(date).split("T")[0];
}
interface User {
  Client_id: string;
  User_names: string;
}
export const AddTask: React.FC<Props> = ({ task, onCancel, onSave }) => {
  const { user, hasPermission } = useUser();
  const canAssignAny = hasPermission("tasks:assign_any");

  //STATES
  const [formData, setFormData] = React.useState({
    ...initialTask,
    ...task,
    assignedTo: !canAssignAny
      ? user?.id || task?.assignedTo || ""
      : task?.assignedTo || "",
    dueDate: formatDateInput(task?.dueDate),
  });

  const [error, setError] = React.useState("");
  const isEditing = Boolean(task?.taskId || task?.id);
  const [userIDs, setUsersid] = React.useState<User[]>([]);

  const handleInputChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (event: SelectChangeEvent) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      const payload = !canAssignAny
        ? { ...formData, assignedTo: user?.id || formData.assignedTo }
        : formData;
      await onSave(payload);
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Error saving task");
    }
  };

  React.useEffect(() => {
    if (!canAssignAny) return;

    const getUsers = async () => {
      const response = await fetch(`${API_URL}/Adminview/userid`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      });

      if (!response.ok) return;
      const data = await response.json();
      setUsersid(data.data || []);
    };

    void getUsers();
  }, [canAssignAny]);

  return (
    <form className="custom-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label">Title</label>
        <input
          className="form-input"
          name="title"
          placeholder="Title"
          value={formData.title}
          onChange={handleInputChange}
          required
        />
      </div>

      <div className="form-group">
        <label className="form-label">Description</label>

        <textarea
          className="form-textarea"
          name="description"
          placeholder="Description"
          value={formData.description}
          onChange={handleInputChange}
          required
        />
      </div>

      <div className="select-container">
        <Box sx={{ minWidth: 120 }}>
          <FormControl fullWidth required>
            <InputLabel>Priority</InputLabel>
            <Select
              name="priority"
              value={formData.priority}
              label="Priority"
              onChange={handleSelectChange}
            >
              <MenuItem value="high">High</MenuItem>
              <MenuItem value="medium">Medium</MenuItem>
              <MenuItem value="low">Low</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {canAssignAny && (
          <Box sx={{ minWidth: 120 }}>
            <FormControl fullWidth required>
              <InputLabel>Assigned to</InputLabel>

              <Select
                name="assignedTo"
                value={formData.assignedTo}
                label="Assigned to"
                onChange={handleSelectChange}
              >
                {userIDs.map((item) => (
                  <MenuItem key={item.Client_id} value={item.Client_id}>
                    {item.User_names}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        )}

        <input
          className="form-input input-date"
          type="date"
          name="dueDate"
          value={formData.dueDate}
          onChange={handleInputChange}
          required
        />
      </div>

      {error && <p className="form-error">{error}</p>}

      <div className="form-actions">
        <button type="button" className="secondary-btn" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="primary-btn">
          {isEditing ? "Update" : "Create Task"}
        </button>
      </div>
    </form>
  );
};
