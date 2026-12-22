import dotenv from "dotenv";
import fs from "fs";
import path from "path";

const isLocalMode = process.argv.includes("--local");

if (isLocalMode) {
  const localEnvPath = path.resolve(process.cwd(), ".env.local");

  if (fs.existsSync(localEnvPath)) {
    dotenv.config({ path: localEnvPath, override: true });
    console.log("[ENV] Modo LOCAL activo (cargando backend/.env.local)");
  } else {
    dotenv.config();
    console.warn(
      "[ENV] backend/.env.local no encontrado; usando backend/.env en modo development.",
    );
  }

  process.env.NODE_ENV = "development";
} else {
  dotenv.config();
  console.log(
    `[ENV] Modo ${process.env.NODE_ENV || "default"} activo (cargando .env / variables del entorno)`,
  );
}
