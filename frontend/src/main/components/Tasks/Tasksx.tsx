import { useCallback, useEffect, useState } from "react";
import CircularProgress from "@mui/material/CircularProgress";
import {
  Searchfilters,
  type EmployeeOption,
} from "./search-filters/filtersBar";
import { Modal } from "../../../components/modal/modal";

import { AddTask } from "@/main/forms/AddTaskform";
import { Tasksmap } from "@/main/utils/taskmap";
import { useNavigate } from "react-router-dom";

import { type ListTasks, type Task } from "../../../type";
import { API_URL } from "@/service/Api";
import { useUser } from "@/context/usercontext";

export function Tasksx() {
  const navigate = useNavigate();
  const { user, clearUser, hasPermission } = useUser();

  const canViewAll = hasPermission("tasks:read_all");
  const canCreate = hasPermission("tasks:create");
  const canManageAny = hasPermission("tasks:manage_any");
  const canManageOwn = hasPermission("tasks:manage_own");

  const [scope, setScope] = useState<"mine" | "all">("mine");
  const [filter, setFilter] = useState("all");
  const [selectedEmployee, setSelectedEmployee] = useState("all");
  const [employees, setEmployees] = useState<EmployeeOption[]>([]);

  const [showmodal, setshow] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const [Tasksdata, setdata] = useState<ListTasks>([]);
  const [loading, setLoading] = useState(true);

  const gettasks = useCallback(
    async (targetScope: "mine" | "all") => {
      try {
        const endpoint =
          targetScope === "all" && canViewAll
            ? `${API_URL}/tasksview/all`
            : `${API_URL}/tasksview`;

        const response = await fetch(endpoint, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        });

        if (!response.ok) {
          if (response.status === 401 || response.statusText === "Unauthorized") {
            clearUser();
            navigate("/");
          }
          return [];
        }

        const data = await response.json();
        return data.data || [];
      } catch (error) {
        console.error(error);
        return [];
      }
    },
    [canViewAll, clearUser, navigate],
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    void gettasks(scope).then((result) => {
      if (active) {
        setdata(result);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [scope, gettasks]);

  useEffect(() => {
    if (!canViewAll) return;

    async function loadEmployees() {
      try {
        const response = await fetch(`${API_URL}/Adminview/userid`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        });
        if (!response.ok) return;
        const json = await response.json();
        setEmployees(json.data || []);
      } catch {
        // Ignore
      }
    }

    void loadEmployees();
  }, [canViewAll]);

  async function saveTask(taskData: Task) {
    const isEditing = Boolean(taskData.taskId);
    const response = await fetch(
      `${API_URL}/tasksview${isEditing ? `/${taskData.taskId}` : ""}`,
      {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(taskData),
      },
    );

    const data = await response.json();

    if (!response.ok) {
      const message = Array.isArray(data.message)
        ? data.message.join(", ")
        : data.message;
      throw new Error(message || "Error saving task");
    }

    const savedTask: Task = data.data;
    setdata((prevTasks) => {
      if (isEditing) {
        if (scope === "mine" && savedTask.assignedTo !== user?.id) {
          return prevTasks.filter((t) => t.taskId !== savedTask.taskId);
        }
        return prevTasks.map((task: Task) =>
          task.taskId === savedTask.taskId ? savedTask : task,
        );
      }

      if (scope === "mine" && savedTask.assignedTo !== user?.id) {
        return prevTasks;
      }
      return [savedTask, ...prevTasks];
    });

    closeModal();
  }

  async function deleteTask(id: string | undefined) {
    const response = await fetch(`${API_URL}/tasksview/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error("Error deleting task");
    }

    setdata((prevTasks) => prevTasks.filter((task: Task) => task.taskId !== id));
  }

  function openEditModal(task: Task) {
    setSelectedTask(task);
    setshow(true);
  }

  function closeModal() {
    setSelectedTask(null);
    setshow(false);
  }

  const HandlechangeStatus = (id: string, status: Task["status"]) => {
    const TasktoUpdate = Tasksdata.find((item) => item.taskId === id);
    if (!TasktoUpdate) return;

    void saveTask({
      ...TasktoUpdate,
      status,
    });
  };

  const canManageTask = (task: Task): boolean => {
    if (canManageAny) return true;
    return canManageOwn && task.assignedTo === user?.id;
  };

  const visibleTasks = Tasksdata.filter((item) => {
    if (!item) return false;
    const matchesStatus = filter === "all" || item.status === filter;
    const matchesEmployee =
      scope !== "all" ||
      selectedEmployee === "all" ||
      item.assignedTo === selectedEmployee;
    return matchesStatus && matchesEmployee;
  });

  const hastask = visibleTasks.length > 0;

  return (
    <div style={{ width: "100%" }}>
      <Searchfilters
        showmodal={showmodal}
        setshow={(value: boolean) => {
          setSelectedTask(null);
          setshow(value);
        }}
        filter={filter}
        setfilter={setFilter}
        canCreate={canCreate}
        canViewAll={canViewAll}
        scope={scope}
        setScope={(next) => {
          setScope(next);
          if (next === "mine") setSelectedEmployee("all");
        }}
        employees={employees}
        selectedEmployee={selectedEmployee}
        setSelectedEmployee={setSelectedEmployee}
      />
      {loading && (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "40px 0",
          }}
        >
          <CircularProgress color="primary" />
        </div>
      )}
      {!loading && hastask && (
        <Tasksmap
          tasks={visibleTasks}
          onDelete={deleteTask}
          onEdit={openEditModal}
          filter="all"
          handlechange={HandlechangeStatus}
          showAssignee={scope === "all"}
          canManageTask={canManageTask}
        />
      )}
      {!loading && !hastask && (
        <p
          style={{
            textAlign: "center",
            color: "var(--text-secondary)",
            padding: "36px 0",
          }}
        >
          Sin tareas para mostrar
        </p>
      )}
      {showmodal && (
        <Modal>
          <AddTask
            task={selectedTask}
            onCancel={closeModal}
            onSave={saveTask}
          />
        </Modal>
      )}
    </div>
  );
}
