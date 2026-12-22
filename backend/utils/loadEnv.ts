import dotenv from "dotenv";
import fs from "fs";
import path from "path";

const isLocalMode = process.argv.includes("--local");

if (isLocalMode) {
  const localEnvPath = path.resolve(process.cwd(), ".env.local");

  if (!fs.existsSync(localEnvPath)) {
    console.error(
      "[ENV] No se encontró backend/.env.local. Copia backend/.env.local.example a backend/.env.local y coloca tus credenciales de PostgreSQL local.",
    );
    process.exit(1);
  }

  dotenv.config({ path: localEnvPath, override: true });
  process.env.NODE_ENV = "development";
  console.log("[ENV] Modo LOCAL activo (cargando backend/.env.local)");
} else {
  dotenv.config();
  console.log(
    `[ENV] Modo ${process.env.NODE_ENV || "default"} activo (cargando .env / variables del entorno)`,
  );
}
