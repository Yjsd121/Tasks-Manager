import { SideBar } from "@/AdminView/components/SideBar/SideBar";
import { UsersTable } from "./table/Table";
import "./AdminView.css";
import { useState, useEffect } from "react";
import { Modal } from "../.././../components/modal/modal";
import { useNavigate } from "react-router-dom";
import { AddUserForm } from "../../forms/Adduser";

import { type User } from "../../../type";
import { API_URL } from "@/service/Api";
import { useUser } from "@/context/usercontext";

export function AdminView() {
  const [data, setdata] = useState<User[]>([]);
  const navigate = useNavigate();
  const { clearUser, hasPermission } = useUser();
  const canCreate = hasPermission("users:create");
  const canEdit = hasPermission("users:update");
  const canDelete = hasPermission("users:delete");

  const [editData, setEdit] = useState<User | null>(null);

  async function getusers(): Promise<User[]> {
    const response = await fetch(`${API_URL}/Adminview/users`, {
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
      throw new Error("Error fetching users");
    }

    const info = await response.json();
    return info.data;
  }

  async function saveuser(userForm: FormData) {
    const id = userForm.get("Client_id")?.toString();
    const isEditng = Boolean(id);
    const response = await fetch(
      `${API_URL}/Adminview${isEditng ? `/${id}` : "/create"}`,
      {
        method: isEditng ? "PUT" : "POST",
        headers: {},
        credentials: "include",
        body: userForm,
      },
    );
    const data = await response.json();

    if (!response.ok) {
      const message = Array.isArray(data.message)
        ? data.message.join(", ")
        : data.message;
      throw new Error(message || "Error saving user");
    }

    setdata((prevUser) => {
      if (isEditng) {
        return prevUser.map((u) =>
          u.Client_id === data.data.Client_id ? data.data : u,
        );
      }

      return [...prevUser, data.data];
    });

    CloseModal();
  }

  async function deleteUser(id: string) {
    const response = await fetch(`${API_URL}/Adminview/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error("Error deleting user");
    }

    setdata((prevUser) => prevUser.filter((u) => u.Client_id !== id));
  }

  useEffect(() => {
    async function loaddata() {
      const users = await getusers();
      setdata(users || []);
    }

    loaddata();
  }, []);

  const totalusers = data.length;
  const [show, setshow] = useState(false);

  function OpenEditmodal(selected: User) {
    setEdit(selected);
    setshow(true);
  }

  function CloseModal() {
    setEdit(null);
    setshow(false);
  }

  return (
    <section className="AdminView-container">
      <SideBar />
      <main className="admin-content">
        <section className="header-card CardStyle">
          <div className="title">
            <h2>Gestión de Usuarios</h2>
            <p>{totalusers} usuarios registrados</p>
          </div>

          {canCreate && (
            <button
              onClick={() => {
                setshow(true);
              }}
              className="btn-add-user"
            >
              Nuevo Usuario
            </button>
          )}
        </section>

        <section className="table-section">
          <UsersTable
            users={data}
            canEdit={canEdit}
            canDelete={canDelete}
            onEdit={OpenEditmodal}
            onDelete={deleteUser}
          />
        </section>

        {(canCreate || canEdit) && show && (
          <Modal>
            <AddUserForm
              user={editData}
              onCancel={CloseModal}
              onSave={saveuser}
            />
          </Modal>
        )}
      </main>
    </section>
  );
}
