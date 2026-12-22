import "./Viewtask.css";
import { Barnav } from "../main/components/barnav/barnav";
import { Minichart } from "./components/minichart/minichart";
import { Tasksx } from "./components/Tasks/Tasksx";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { type ListStast } from "../type";
import { API_URL } from "@/service/Api";
import { useUser } from "@/context/usercontext";

export function Viewtask() {
  const navigate = useNavigate();
  const { user, clearUser } = useUser();
  const [Data, setdata] = useState<ListStast>([]);

  async function MiniData() {
    try {
      const response = await fetch(`${API_URL}/Minichart/${user?.name || "me"}`, {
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
        throw new Error("Error fetching stats");
      }
      const data = await response.json();

      return data.data;
    } catch (err) {
      console.log(err);
    }
  }

  useEffect(() => {
    async function load() {
      const data = await MiniData();
      setdata(data || []);
    }
    load();
  }, []);

  return (
    <main>
      <Barnav />
      <Minichart stats={Data} />

      <div className="correct">
        <Tasksx />
      </div>
    </main>
  );
}
