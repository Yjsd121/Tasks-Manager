import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { GetMe } from "@/login/service/Auth.service";

export interface AuthUser {
  id: string;
  email: string;
  role: string;
  name: string;
  lastName: string;
  img: string | null;
  firstLogin: boolean;
  permissions: string[];
}

export function normalizeRole(role?: string): string {
  return (role ?? "").trim().toLowerCase();
}

const FALLBACK_ROLE_PERMISSIONS: Record<string, string[]> = {
  admin: [
    "dashboard:view",
    "users:read",
    "users:create",
    "users:update",
    "users:delete",
    "tasks:read_own",
    "tasks:read_all",
    "tasks:create",
    "tasks:assign_any",
    "tasks:manage_own",
    "tasks:manage_any",
    "access:manage",
  ],
  supervisor: [
    "dashboard:view",
    "users:read",
    "tasks:read_own",
    "tasks:read_all",
    "tasks:create",
    "tasks:assign_any",
    "tasks:manage_own",
    "tasks:manage_any",
  ],
  employee: ["tasks:read_own", "tasks:create", "tasks:manage_own"],
};

export function getDefaultRouteForRole(role?: string): string {
  const normalized = normalizeRole(role);
  if (normalized === "admin" || normalized === "supervisor") {
    return "/AdminView/Dashboard";
  }
  if (normalized === "employee") {
    return "/tasksview";
  }
  return "/";
}

export function getDefaultRouteForUser(user: AuthUser): string {
  const normalized = normalizeRole(user.role);
  if (normalized === "employee") {
    return "/tasksview";
  }
  if (user.permissions.includes("dashboard:view")) return "/AdminView/Dashboard";
  if (user.permissions.includes("users:read")) return "/AdminView/User";
  if (
    user.permissions.includes("tasks:read_own") ||
    user.permissions.includes("tasks:read_all")
  ) {
    return "/AdminView/Mytasks";
  }
  if (user.permissions.includes("access:manage")) return "/AdminView/Access";
  return "/tasksview";
}

interface UserContextType {
  user: AuthUser | null;
  loading: boolean;
  refreshUser: () => Promise<AuthUser | null>;
  clearUser: () => void;
  hasPermission: (code: string) => boolean;
}

const UserContext = createContext<UserContextType | null>(null);

interface Props {
  children: ReactNode;
}

export const UserProvider: React.FC<Props> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
    try {
      const response = await GetMe();
      if (!response.ok || response.status === 204) {
        setUser(null);
        return null;
      }

      const infoUser = await response.json();
      const raw = infoUser?.data?.[0];

      if (!raw) {
        setUser(null);
        return null;
      }

      const normalizedRole = normalizeRole(raw.Role);
      const mapped: AuthUser = {
        id: raw.Client_id,
        email: raw.User_email,
        role: raw.Role,
        name: raw.User_names,
        lastName: raw.User_lastnames,
        img: raw.Img_rute ?? null,
        firstLogin: Boolean(raw.first_login),
        permissions: Array.isArray(raw.permissions)
          ? raw.permissions
          : (FALLBACK_ROLE_PERMISSIONS[normalizedRole] ?? []),
      };

      setUser(mapped);
      window.localStorage.setItem(
        "user",
        JSON.stringify({
          email: mapped.email,
          id: mapped.id,
          role: mapped.role,
          name: mapped.name,
          LastName: mapped.lastName,
          Img: mapped.img,
        }),
      );

      return mapped;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearUser = useCallback(() => {
    setUser(null);
    window.localStorage.clear();
  }, []);

  const hasPermission = useCallback(
    (code: string): boolean => {
      if (!user) return false;
      return user.permissions.includes(code);
    },
    [user],
  );

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  return (
    <UserContext.Provider
      value={{
        user,
        loading,
        refreshUser,
        clearUser,
        hasPermission,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser debe usarse dentro de un UserProvider");
  }
  return context;
};

export const UserDcontext = useUser;
