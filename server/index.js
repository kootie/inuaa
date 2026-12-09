import { createServer } from "node:http";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const dataFile = join(root, "data", "state.json");
const port = Number(process.env.PORT || 8787);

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
  await writeFile(temporaryFile, `${JSON.stringify(state, null, 2)}\n`, "utf8");
  await rename(temporaryFile, dataFile);
}

async function readJson(request) {
  let body = "";
  for await (const chunk of request) body += chunk;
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
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= maximumLength;
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`);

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

    if (request.method === "POST" && url.pathname === "/api/categories") {
      const body = await readJson(request);
      if (!validString(body.name) || !validString(body.emoji, 12)) {
        send(response, 400, { error: "Name and emoji are required" });
        return;
      }
      const target = Number(body.target);
      if (!Number.isFinite(target) || target < 0) {
        send(response, 400, { error: "Target must be zero or greater" });
        return;
      }
      const id = state.categories.reduce((maximum, category) => Math.max(maximum, category.id), 0) + 1;
      const category = {
        id,
        name: body.name.trim(),
        emoji: body.emoji,
        color: ["lilac", "peach", "blue", "mint", "yellow"][state.categories.length % 5],
        amount: 0,
        target,
        streak: 0,
        tier: "Balanced",
        autoInvest: false,
      };
      state.categories.push(category);
      await saveState();
      send(response, 201, category);
      return;
    }

    if (request.method === "POST" && url.pathname === "/api/spends") {
      const body = await readJson(request);
      const spent = Number(body.spent);
      const categoryId = Number(body.categoryId);
      if (!validString(body.title) || !Number.isFinite(spent) || spent <= 0) {
        send(response, 400, { error: "Title and a positive spend amount are required" });
        return;
      }
      const category = state.categories.find((item) => item.id === categoryId);
      if (!category) {
        send(response, 404, { error: "Category not found" });
        return;
      }
      const roundup = (10 - (spent % 10)) % 10;
      category.amount += roundup;
      const activity = {
        id: state.activity.reduce((maximum, item) => Math.max(maximum, item.id), 0) + 1,
        title: body.title.trim(),
        category: category.name,
        spent,
        roundup,
        time: "Just now",
      };
      state.activity.unshift(activity);
      await saveState();
      send(response, 201, { category, activity });
      return;
    }

    const categoryMatch = url.pathname.match(/^\/api\/categories\/([^/]+)$/);
    if (request.method === "PATCH" && categoryMatch) {
      const category = state.categories.find((item) => item.id === Number(categoryMatch[1]));
      if (!category) {
        send(response, 404, { error: "Category not found" });
        return;
      }
      const body = await readJson(request);
      if (Object.hasOwn(body, "autoInvest")) {
        if (typeof body.autoInvest !== "boolean") {
          send(response, 400, { error: "autoInvest must be boolean" });
          return;
        }
        category.autoInvest = body.autoInvest;
      }
      if (Object.hasOwn(body, "tier")) {
        if (!["Steady", "Balanced", "Growth"].includes(body.tier)) {
          send(response, 400, { error: "Invalid tier" });
          return;
        }
        category.tier = body.tier;
      }
      await saveState();
      send(response, 200, category);
      return;
    }

    if (request.method === "PATCH" && url.pathname === "/api/circles") {
      const body = await readJson(request);
      if (!validString(body.name) || typeof body.joined !== "boolean") {
        send(response, 400, { error: "Circle name and joined status are required" });
        return;
      }
      state.joinedCircles = body.joined
        ? [...new Set([...state.joinedCircles, body.name.trim()])]
        : state.joinedCircles.filter((name) => name !== body.name.trim());
      await saveState();
      send(response, 200, { joinedCircles: state.joinedCircles });
      return;
    }

    send(response, 404, { error: "Not found" });
  } catch (error) {
    if (error instanceof SyntaxError) {
      send(response, 400, { error: "Invalid JSON" });
      return;
    }
    console.error(error);
    send(response, 500, { error: "Internal server error" });
  }
});

await loadState();
server.listen(port, "0.0.0.0", () => {
  console.log(`Roundup API listening on http://localhost:${port}`);
});
send(response, 404, { error: "Not found" });
