import crypto from "node:crypto";

const ADMIN_SESSION_SECRET =
  (process.env.ADMIN_SESSION_SECRET || "").trim() || crypto.randomBytes(32).toString("hex");
const ADMIN_SESSION_TTL_MS = 8 * 60 * 60 * 1000;

let claimedAdmin = null;
const revokedAdminJtis = new Set();
const authAttemptsByIp = new Map();

let clinicAdminSettings = {
  clinicNotice: "",
  opdHours: "Mon–Sat · 9:00 AM – 8:00 PM",
  deskPhone: "+91 7118-271400",
  videoBookingOpen: true,
  updatedAt: new Date().toISOString(),
};

function safeStringEqual(a, b) {
  const hashA = crypto.createHash("sha256").update(String(a), "utf8").digest();
  const hashB = crypto.createHash("sha256").update(String(b), "utf8").digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashAdminPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function getEnvAdminCredentials() {
  const envPass = (process.env.ADMIN_PASSWORD || "").trim();
  const envUser = (process.env.ADMIN_USERNAME || "admin").trim() || "admin";
  return envPass ? { username: envUser, password: envPass } : null;
}

function checkAuthRateLimit(ip) {
  const now = Date.now();
  const existing = authAttemptsByIp.get(ip);
  if (!existing || existing.resetAt <= now) {
    authAttemptsByIp.set(ip, { count: 1, resetAt: now + 5 * 60 * 1000 });
    return true;
  }
  if (existing.count >= 12) {
    return false;
  }
  existing.count += 1;
  return true;
}

function issueAdminToken(username) {
  const expiresAt = Date.now() + ADMIN_SESSION_TTL_MS;
  const payload = {
    sub: username,
    jti: crypto.randomBytes(16).toString("hex"),
    exp: expiresAt,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", ADMIN_SESSION_SECRET)
    .update(encoded)
    .digest("base64url");
  return { token: `${encoded}.${sig}`, expiresAt };
}

function verifyAdminBearer(authHeader) {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  const rawToken = authHeader.slice(7).trim();
  const parts = rawToken.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", ADMIN_SESSION_SECRET)
    .update(encoded)
    .digest("base64url");
  if (!safeStringEqual(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    if (!parsed.sub || !parsed.jti || typeof parsed.exp !== "number") return null;
    if (parsed.exp <= Date.now()) return null;
    if (revokedAdminJtis.has(parsed.jti)) return null;
    return { username: parsed.sub, jti: parsed.jti, exp: parsed.exp };
  } catch {
    return null;
  }
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string" && req.body.trim()) {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 64) {
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
    req.on("error", () => resolve({}));
  });
}

function resolveAction(req) {
  const fromQuery = Array.isArray(req.query?.action) ? req.query.action[0] : req.query?.action;
  if (fromQuery) return String(fromQuery).toLowerCase();
  const urlPath = (req.url || "").split("?")[0];
  const segments = urlPath.split("/").filter(Boolean);
  return (segments[segments.length - 1] || "").toLowerCase();
}

function resolveClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  return req.socket?.remoteAddress || "unknown";
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const action = resolveAction(req);
  const method = (req.method || "GET").toUpperCase();
  const ip = resolveClientIp(req);

  if (action === "status" && method === "GET") {
    const envCreds = getEnvAdminCredentials();
    const envLocked = Boolean(envCreds);
    const configured = envLocked || Boolean(claimedAdmin);
    return res.status(200).json({
      configured,
      envLocked,
      requiresSetup: !configured,
    });
  }

  if (action === "setup" && method === "POST") {
    if (!checkAuthRateLimit(ip)) {
      return res.status(429).json({ error: "Too many attempts. Please wait a few minutes." });
    }
    if (getEnvAdminCredentials() || claimedAdmin) {
      return res.status(403).json({ error: "Admin login is already configured. Please sign in." });
    }
    const body = await readJsonBody(req);
    const username = typeof body?.username === "string" ? body.username.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (username.length < 2 || username.length > 40) {
      return res.status(400).json({ error: "Username must be between 2 and 40 characters." });
    }
    if (password.length < 4 || password.length > 128) {
      return res.status(400).json({ error: "Password must be between 4 and 128 characters." });
    }

    const salt = crypto.randomBytes(16).toString("hex");
    claimedAdmin = {
      username,
      salt,
      hashHex: hashAdminPassword(password, salt),
    };

    const { token, expiresAt } = issueAdminToken(username);
    return res.status(201).json({
      token,
      username,
      expiresAt,
      envLocked: false,
    });
  }

  if (action === "login" && method === "POST") {
    if (!checkAuthRateLimit(ip)) {
      return res.status(429).json({ error: "Too many login attempts. Please wait a few minutes." });
    }
    const body = await readJsonBody(req);
    const username = typeof body?.username === "string" ? body.username.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!username || !password) {
      return res.status(400).json({ error: "Enter both admin username and password." });
    }

    const envCreds = getEnvAdminCredentials();
    if (envCreds) {
      const userOk = safeStringEqual(username.toLowerCase(), envCreds.username.toLowerCase());
      const passOk = safeStringEqual(password, envCreds.password);
      if (!userOk || !passOk) {
        return res.status(401).json({ error: "Invalid admin username or password." });
      }
      const { token, expiresAt } = issueAdminToken(envCreds.username);
      return res.status(200).json({ token, username: envCreds.username, expiresAt, envLocked: true });
    }

    if (!claimedAdmin) {
      return res.status(409).json({
        error: "Admin password has not been set yet. Complete the first-time setup form.",
        requiresSetup: true,
      });
    }

    const userOk = safeStringEqual(username.toLowerCase(), claimedAdmin.username.toLowerCase());
    const attemptedHash = hashAdminPassword(password, claimedAdmin.salt);
    const passOk = safeStringEqual(attemptedHash, claimedAdmin.hashHex);
    if (!userOk || !passOk) {
      return res.status(401).json({ error: "Invalid admin username or password." });
    }

    const { token, expiresAt } = issueAdminToken(claimedAdmin.username);
    return res.status(200).json({ token, username: claimedAdmin.username, expiresAt, envLocked: false });
  }

  if (action === "session" && method === "GET") {
    const session = verifyAdminBearer(req.headers.authorization);
    if (!session) {
      return res.status(401).json({ authenticated: false });
    }
    return res.status(200).json({
      authenticated: true,
      username: session.username,
      expiresAt: session.exp,
      envLocked: Boolean(getEnvAdminCredentials()),
    });
  }

  if (action === "logout" && method === "POST") {
    const session = verifyAdminBearer(req.headers.authorization);
    if (session) {
      revokedAdminJtis.add(session.jti);
    }
    return res.status(200).json({ ok: true });
  }

  if (action === "change-password" && method === "POST") {
    const session = verifyAdminBearer(req.headers.authorization);
    if (!session) {
      return res.status(401).json({ error: "Admin session expired. Please sign in again." });
    }
    if (getEnvAdminCredentials()) {
      return res.status(403).json({
        error: "Admin credentials are managed via Vercel environment variables (ADMIN_PASSWORD).",
      });
    }
    const body = await readJsonBody(req);
    const nextUsername =
      typeof body?.username === "string" && body.username.trim()
        ? body.username.trim()
        : session.username;
    const nextPassword = typeof body?.newPassword === "string" ? body.newPassword : "";

    if (nextUsername.length < 2 || nextUsername.length > 40) {
      return res.status(400).json({ error: "Username must be between 2 and 40 characters." });
    }
    if (nextPassword.length < 4 || nextPassword.length > 128) {
      return res.status(400).json({ error: "New password must be between 4 and 128 characters." });
    }

    const salt = crypto.randomBytes(16).toString("hex");
    claimedAdmin = {
      username: nextUsername,
      salt,
      hashHex: hashAdminPassword(nextPassword, salt),
    };
    revokedAdminJtis.add(session.jti);
    const { token, expiresAt } = issueAdminToken(nextUsername);
    return res.status(200).json({ token, username: nextUsername, expiresAt });
  }

  if (action === "settings") {
    const session = verifyAdminBearer(req.headers.authorization);
    if (!session) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    if (method === "GET") {
      return res.status(200).json({ settings: clinicAdminSettings });
    }
    if (method === "PUT") {
      const body = await readJsonBody(req);
      const { clinicNotice, opdHours, deskPhone, videoBookingOpen } = body ?? {};
      clinicAdminSettings = {
        clinicNotice:
          typeof clinicNotice === "string"
            ? clinicNotice.trim().slice(0, 240)
            : clinicAdminSettings.clinicNotice,
        opdHours:
          typeof opdHours === "string" && opdHours.trim()
            ? opdHours.trim().slice(0, 80)
            : clinicAdminSettings.opdHours,
        deskPhone:
          typeof deskPhone === "string" && deskPhone.trim()
            ? deskPhone.trim().slice(0, 30)
            : clinicAdminSettings.deskPhone,
        videoBookingOpen:
          typeof videoBookingOpen === "boolean"
            ? videoBookingOpen
            : clinicAdminSettings.videoBookingOpen,
        updatedAt: new Date().toISOString(),
      };
      return res.status(200).json({ settings: clinicAdminSettings });
    }
  }

  return res.status(404).json({ error: "Admin endpoint not found." });
}
