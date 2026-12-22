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
}

export function normalizeRole(role?: string): string {
  return (role ?? "").trim().toLowerCase();
}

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

interface UserContextType {
  user: AuthUser | null;
  loading: boolean;
  refreshUser: () => Promise<AuthUser | null>;
  clearUser: () => void;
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

      const mapped: AuthUser = {
        id: raw.Client_id,
        email: raw.User_email,
        role: raw.Role,
        name: raw.User_names,
        lastName: raw.User_lastnames,
        img: raw.Img_rute ?? null,
        firstLogin: Boolean(raw.first_login),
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
