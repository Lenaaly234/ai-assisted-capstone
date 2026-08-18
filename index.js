const http = require("http");
const fs = require("fs");
const path = require("path");
const { validateSettings } = require("./lib/validate");

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");
const SETTINGS_FILE = path.join(__dirname, "data", "settings.json");

const MIME_TYPES = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "application/javascript",
  ".json": "application/json",
};

const DEFAULT_SETTINGS = {
  displayName: "",
  email: "",
  username: "",
  bio: "",
  theme: "system",
  language: "en",
  notifications: false,
};

function readSettings() {
  try {
    const raw = fs.readFileSync(SETTINGS_FILE, "utf8");
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function writeSettings(settings) {
  fs.mkdirSync(path.dirname(SETTINGS_FILE), { recursive: true });
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2), "utf8");
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(payload));
}

function serveStatic(req, res) {
  const filePath = path.join(PUBLIC_DIR, req.url === "/" ? "index.html" : req.url);
  const resolved = path.resolve(filePath);

  if (!resolved.startsWith(PUBLIC_DIR)) {
    sendJson(res, 403, { error: "Forbidden" });
    return;
  }

  fs.readFile(resolved, (err, data) => {
    if (err) {
      sendJson(res, 404, { error: "Not found" });
      return;
    }

    const ext = path.extname(resolved);
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    res.end(data);
  });
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 10_000) {
        reject(new Error("Payload too large"));
        req.destroy();
      }
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === "/api/settings" && req.method === "GET") {
    sendJson(res, 200, { settings: readSettings() });
    return;
  }

  if (url.pathname === "/api/settings" && req.method === "POST") {
    try {
      const body = await readBody(req);
      let data;

      try {
        data = JSON.parse(body || "{}");
      } catch {
        sendJson(res, 400, { errors: { _form: "Invalid JSON payload." } });
        return;
      }

      const result = validateSettings(data);

      if (!result.isValid) {
        sendJson(res, 400, { errors: result.errors });
        return;
      }

      writeSettings(result.values);
      sendJson(res, 200, { settings: result.values, message: "Settings saved." });
    } catch (error) {
      sendJson(res, 500, { error: error.message || "Internal server error" });
    }
    return;
  }

  serveStatic(req, res);
});

server.listen(PORT, () => {
  console.log(`Settings app running at http://localhost:${PORT}`);
});
