/** The dev server the photographing scripts draw from: one already running on port 7000, or one started for the run. */
import { spawn, type ChildProcess } from "node:child_process";
import { fileURLToPath } from "node:url";

export const ORIGIN = "http://127.0.0.1:7000";
const site = fileURLToPath(new URL("..", import.meta.url));

const up = () =>
  fetch(`${ORIGIN}/dev/og?page=/`)
    .then((r) => r.ok)
    .catch(() => false);

/** Null when a server was already running, so `stop` leaves it alone. */
export async function startServer(): Promise<ChildProcess | null> {
  if (await up()) return null;
  const server = spawn("pnpm", ["exec", "react-router", "dev"], { cwd: site, stdio: "ignore", detached: true });
  for (let i = 0; i < 120; i++) {
    await new Promise((r) => setTimeout(r, 500));
    if (await up()) return server;
  }
  stop(server);
  throw new Error("The dev server did not start on port 7000.");
}

export function stop(server: ChildProcess | null) {
  if (server?.pid) process.kill(-server.pid);
}
