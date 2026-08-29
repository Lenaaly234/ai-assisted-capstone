const http = require("http");
const fs = require("fs");
const path = require("path");
const { validateProfileSettings } = require("./lib/validate");

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");
const LIB_DIR = path.join(__dirname, "lib");
const SETTINGS_FILE = path.join(__dirname, "data", "settings.json");

const MIME_TYPES = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "application/javascript",
  ".json": "application/json",
};

const DEFAULT_PROFILE = {
  displayName: "",
  email: "",
  username: "",
  bio: "",
};

function readSettings() {
  try {
    const raw = fs.readFileSync(SETTINGS_FILE, "utf8");
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function readProfile() {
  const settings = readSettings();
  return {
    displayName: settings.displayName ?? "",
    email: settings.email ?? "",
    username: settings.username ?? "",
    bio: settings.bio ?? "",
  };
}

function writeProfile(profile) {
  const settings = { ...readSettings(), ...profile };
  fs.mkdirSync(path.dirname(SETTINGS_FILE), { recursive: true });
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2), "utf8");
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(payload));
}

function serveFile(res, filePath, contentType) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      sendJson(res, 404, { error: "Not found" });
      return;
    }
    res.writeHead(200, { "Content-Type": contentType });
    res.end(data);
  });
}

function serveValidationJs(res) {
  const sourcePath = path.join(LIB_DIR, "validate.js");
  fs.readFile(sourcePath, "utf8", (err, source) => {
    if (err) {
      sendJson(res, 500, { error: "Validation module unavailable" });
      return;
    }

    const browserSource = `${source}\nwindow.validateProfileSettings = validateProfileSettings;\n`;
    res.writeHead(200, { "Content-Type": "application/javascript" });
    res.end(browserSource);
  });
}

function serveStatic(req, res) {
  const urlPath = req.url === "/" ? "/index.html" : req.url;
  const filePath = path.join(PUBLIC_DIR, urlPath);
  const resolved = path.resolve(filePath);

  if (!resolved.startsWith(PUBLIC_DIR)) {
    sendJson(res, 403, { error: "Forbidden" });
    return;
  }

  const ext = path.extname(resolved);
  serveFile(res, resolved, MIME_TYPES[ext] || "application/octet-stream");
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

  if (url.pathname === "/validation.js") {
    serveValidationJs(res);
    return;
  }

  if (url.pathname === "/api/profile" && req.method === "GET") {
    sendJson(res, 200, { profile: readProfile() });
    return;
  }

  if (url.pathname === "/api/profile" && req.method === "POST") {
    try {
      const body = await readBody(req);
      let data;

      try {
        data = JSON.parse(body || "{}");
      } catch {
        sendJson(res, 400, { errors: { _form: "Invalid JSON payload." } });
        return;
      }

      const result = validateProfileSettings(data);

      if (!result.isValid) {
        sendJson(res, 400, { errors: result.errors });
        return;
      }

      writeProfile(result.values);
      sendJson(res, 200, {
        profile: result.values,
        message: "Settings saved successfully.",
      });
    } catch (error) {
      sendJson(res, 500, { error: error.message || "Internal server error" });
    }
    return;
  }

  serveStatic(req, res);
});

server.listen(PORT, () => {
  console.log(`Profile settings app running at http://localhost:${PORT}`);
});
