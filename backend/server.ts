import "./utils/loadEnv.js";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import authmiddleware from "./middlewares/Auth.middleware.js";

import AuthRoutes from "./Auth/Auth.routes.js";
import TaskRoutes from "./tasks/tasks.routes.js";
import UserRoutes from "./users/user.routes.js";
import MinichartRoutes from "./charts/Minichart/minichart.routes.js";
import DashboardRoutes from "./charts/Dashboard/Dashboard.routes.js";
import AccessRoutes from "./access/access.routes.js";

import { connectDB } from "./utils/bdConnection.js";
import { ensureAccessTables } from "./access/access.service.js";

const app = express();
app.set("trust proxy", 1);
const port = Number(process.env.PORT) || 3000;

// Configuración CORS dinámica para permitir el cliente sin importar el puerto/IP
app.use(cors({
  origin: true, // Refleja dinámicamente el origen de la petición
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser()); // Habilitar lectura de cookies

app.use("/uploads", express.static("uploads"));

app.use("/Auth", AuthRoutes);

app.use(authmiddleware);

app.use("/tasksview", TaskRoutes);
app.use("/Adminview", UserRoutes);
app.use("/Minichart", MinichartRoutes);
app.use("/Dashboard", DashboardRoutes);
app.use("/Access", AccessRoutes);

app.use((_req, res) => {
  res.status(404).json({
    ok: false,
    message: "Ruta de API no encontrada",
  });
});

async function startServer() {
  await connectDB();
  await ensureAccessTables();
  console.log("[ACCESS] Matriz de permisos lista.");

  app.listen(port, "0.0.0.0", () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error("Error iniciando el servidor:", err);
  process.exit(1);
});
