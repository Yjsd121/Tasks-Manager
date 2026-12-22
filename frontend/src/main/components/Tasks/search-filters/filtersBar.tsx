import "./filterBar.css";

export interface EmployeeOption {
  Client_id: string;
  User_names: string;
}

interface Props {
  showmodal: boolean;
  setshow: (showmodal: boolean) => void;
  filter: string;
  setfilter: (item: string) => void;
  canCreate: boolean;
  canViewAll?: boolean;
  scope?: "mine" | "all";
  setScope?: (scope: "mine" | "all") => void;
  employees?: EmployeeOption[];
  selectedEmployee?: string;
  setSelectedEmployee?: (id: string) => void;
}

export const Searchfilters: React.FC<Props> = ({
  showmodal,
  setshow,
  filter,
  setfilter,
  canCreate,
  canViewAll = false,
  scope = "mine",
  setScope,
  employees = [],
  selectedEmployee = "all",
  setSelectedEmployee,
}) => {
  const filters = ["all", "pending", "in process", "completed"];

  return (
    <section className="Search-container CardStyle">
      <div className="filters-left">
        {canViewAll && setScope && (
          <div className="filters-container">
            <button
              type="button"
              className={scope === "mine" ? "filter active" : "filter"}
              onClick={() => setScope("mine")}
            >
              Mis Tareas
            </button>
            <button
              type="button"
              className={scope === "all" ? "filter active" : "filter"}
              onClick={() => setScope("all")}
            >
              Todas las Tareas
            </button>
          </div>
        )}

        <div className="filters-container">
          {filters.map((item) => (
            <button
              type="button"
              key={item}
              className={filter === item ? "filter active" : "filter"}
              onClick={() => setfilter(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {canViewAll && scope === "all" && setSelectedEmployee && (
          <select
            className="employee-filter-select"
            value={selectedEmployee}
            onChange={(e) => setSelectedEmployee(e.target.value)}
            aria-label="Filtrar por empleado"
          >
            <option value="all">Todos los empleados</option>
            {employees.map((emp) => (
              <option key={emp.Client_id} value={emp.Client_id}>
                {emp.User_names}
              </option>
            ))}
          </select>
        )}
      </div>

      {canCreate && (
        <div className="search-container">
          <button
            type="button"
            onClick={() => {
              setshow(!showmodal);
            }}
          >
            Add new task
          </button>
        </div>
      )}
    </section>
  );
};
