import { createServer } from "node:http";
import { mkdir, readFile, rename, writeFile, stat } from "node:fs/promises";
import { dirname, join, extname } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const dataFile = join(root, "data", "state.json");
const distDir = join(root, "..", "dist");
const port = Number(process.env.PORT || 8787);

const mimeTypes = {
  ".html": "text/html",
  ".js": "application/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
  ".json": "application/json"
};

const seedState = {
  categories: [
    { id: 1, name: "Matatu moments", emoji: "🚌", color: "lilac", amount: 6240, target: 10000, streak: 7, tier: "Balanced", autoInvest: false },
    { id: 2, name: "Chapati fund", emoji: "🫓", color: "peach", amount: 2480, target: 5000, streak: 4, tier: "Steady", autoInvest: false },
    { id: 3, name: "Airtime top-ups", emoji: "📱", color: "blue", amount: 1800, target: 3000, streak: 3, tier: "Steady", autoInvest: true },
    { id: 4, name: "Coast getaway", emoji: "🌊", color: "mint", amount: 2900, target: 15000, streak: 2, tier: "Growth", autoInvest: false },
    { id: 5, name: "Rainy day", emoji: "🌦️", color: "yellow", amount: 5220, target: 10000, streak: 9, tier: "Balanced", autoInvest: true },
  ],
  activity: [
    { id: 1, title: "Java House", category: "Chapati fund", spent: 385, roundup: 5, time: "Today, 10:42 AM" },
    { id: 2, title: "Little Cab", category: "Matatu moments", spent: 247, roundup: 3, time: "Today, 9:18 AM" },
    { id: 3, title: "Safaricom", category: "Airtime top-ups", spent: 200, roundup: 0, time: "Today, 8:05 AM" },
    { id: 4, title: "Naivas", category: "Rainy day", spent: 764, roundup: 6, time: "Yesterday, 6:31 PM" },
  ],
  joinedCircles: [],
};

let state = structuredClone(seedState);

async function loadState() {
  try {
    state = JSON.parse(await readFile(dataFile, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    await saveState();
  }
}

async function saveState() {
  await mkdir(dirname(dataFile), { recursive: true });

  const temporaryFile = `${dataFile}.tmp`;

  await writeFile(
    temporaryFile,
    `${JSON.stringify(state, null, 2)}\n`,
    "utf8"
  );

  await rename(temporaryFile, dataFile);
}

async function readJson(request) {
  let body = "";

  for await (const chunk of request) {
    body += chunk;
  }

  if (!body) return {};

  return JSON.parse(body);
}

function send(response, status, payload) {
  response.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET,POST,PATCH,OPTIONS",
  });

  response.end(JSON.stringify(payload));
}

function validString(value, maximumLength = 80) {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.trim().length <= maximumLength
  );
}

async function serveFile(response, filePath) {
  const content = await readFile(filePath);

  response.writeHead(200, {
    "Content-Type":
      mimeTypes[extname(filePath)] || "application/octet-stream",
  });

  response.end(content);
}

const server = createServer(async (request, response) => {
  const url = new URL(
    request.url || "/",
    `http://${request.headers.host || "localhost"}`
  );

  if (request.method === "OPTIONS") {
    send(response, 204, {});
    return;
  }

  try {
    if (request.method === "GET" && url.pathname === "/api/health") {
      send(response, 200, { status: "ok" });
      return;
    }

    if (request.method === "GET" && url.pathname === "/api/state") {
      send(response, 200, state);
      return;
    }

    // KEEP ALL YOUR EXISTING API ROUTES HERE
    // categories
    // spends
    // circles
    // patches
    // etc.

    if (!url.pathname.startsWith("/api")) {
      try {
        const requested =
          url.pathname === "/"
            ? join(distDir, "index.html")
            : join(distDir, url.pathname);

        await stat(requested);

        await serveFile(response, requested);
        return;
      } catch {}

      await serveFile(
        response,
        join(distDir, "index.html")
      );

      return;
    }

    send(response, 404, { error: "Not found" });
  } catch (error) {
    console.error(error);

    send(response, 500, {
      error: "Internal server error",
    });
  }
});

await loadState();

server.listen(port, "0.0.0.0", () => {
  console.log(`Roundup API listening on http://localhost:${port}`);
});
