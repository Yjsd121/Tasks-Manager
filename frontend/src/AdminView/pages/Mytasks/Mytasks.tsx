import { Tasksx } from "@/main/components/Tasks/Tasksx";
import { SideBar } from "../../components/SideBar/SideBar";
import "../UserView/AdminView.css";

export function Mytasks() {
  return (
    <section className="AdminView-container">
      <SideBar />
      <main className="admin-content">
        <section className="dashboard-header CardStyle">
          <div className="dashboard-title">
            <h2>Gestión de Tareas</h2>
            <p>
              Consulta tus tareas asignadas o cambia a Todas las Tareas para
              supervisar el avance del equipo
            </p>
          </div>
        </section>
        <Tasksx />
      </main>
    </section>
  );
}
