import { spawn } from "child_process";

const isWin = process.platform === "win32";
const npmCmd = isWin ? "npm.cmd" : "npm";

function startProcess(name, colorCode, args) {
  const child = spawn(npmCmd, args, {
    stdio: ["inherit", "pipe", "pipe"],
    shell: isWin,
  });

  const prefix = `\x1b[${colorCode}m[${name}]\x1b[0m`;

  child.stdout.on("data", (chunk) => {
    const lines = chunk.toString().split(/\r?\n/);
    for (const line of lines) {
      if (line.trim()) {
        process.stdout.write(`${prefix} ${line}\n`);
      }
    }
  });

  child.stderr.on("data", (chunk) => {
    const lines = chunk.toString().split(/\r?\n/);
    for (const line of lines) {
      if (line.trim()) {
        process.stderr.write(`${prefix} ${line}\n`);
      }
    }
  });

  child.on("exit", (code) => {
    if (code !== 0 && code !== null) {
      process.stderr.write(`${prefix} Proceso finalizado con código ${code}\n`);
    }
  });

  return child;
}

console.log("Iniciando Tasks-Manager en MODO LOCAL (localhost)...");
console.log("  Backend:  http://localhost:3000 (usa backend/.env.local)");
console.log("  Frontend: http://localhost:5173 (usa frontend/.env.development)\n");

const backend = startProcess("BACKEND", "36", ["--prefix", "backend", "run", "dev:local"]);
const frontend = startProcess("FRONTEND", "35", ["--prefix", "frontend", "run", "dev"]);

function shutdown() {
  backend.kill("SIGINT");
  frontend.kill("SIGINT");
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
