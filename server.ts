import express from "express";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

// Env files are loaded via loadEnvIfAvailable() below after __dirname is initialized

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";

class MissingGeminiKeyError extends Error {
  constructor() {
    super(
      "Friday AI needs a Gemini API key attached in Settings > Secrets (GEMINI_API_KEY) to respond."
    );
    this.name = "MissingGeminiKeyError";
  }
}

function loadEnvIfAvailable() {
  if (typeof process.loadEnvFile !== "function") return;
  for (const file of [".env.local", ".env"]) {
    try {
      process.loadEnvFile(path.resolve(__dirname, file));
    } catch {
      // File not present; continue checking runtime environment variables
    }
  }
}

loadEnvIfAvailable();

function resolveGeminiKey() {
  let key = (
    process.env.GEMINI_API_KEY ||
    process.env.API_KEY ||
    process.env.GOOGLE_API_KEY ||
    ""
  ).trim();
  if (!key) {
    loadEnvIfAvailable();
    key = (
      process.env.GEMINI_API_KEY ||
      process.env.API_KEY ||
      process.env.GOOGLE_API_KEY ||
      ""
    ).trim();
  }
  return key;
}

function getGeminiClient() {
  const apiKey = resolveGeminiKey();
  if (!apiKey) {
    throw new MissingGeminiKeyError();
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function extractResponseText(response: unknown): string {
  const res = response as {
    text?: string;
    candidates?: Array<{
      finishReason?: string;
      content?: { parts?: Array<{ text?: string; thought?: boolean }> };
    }>;
  };
  if (typeof res?.text === "string" && res.text.trim()) {
    return res.text.trim();
  }
  const parts = res?.candidates?.[0]?.content?.parts;
  if (Array.isArray(parts)) {
    const joined = parts
      .filter((p) => !p?.thought && typeof p?.text === "string")
      .map((p) => p.text)
      .join("")
      .trim();
    if (joined) return joined;
  }
  return "";
}

function parseGeminiJson(rawText: string | undefined) {
  const cleaned = (rawText ?? "")
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  if (!cleaned) {
    throw new Error("Empty response from Gemini model.");
  }

  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
    }
    throw new Error("Invalid JSON response from Gemini model.");
  }
}

async function generateJsonWithRetry(
  ai: GoogleGenAI,
  params: Parameters<GoogleGenAI["models"]["generateContent"]>[0],
  options: { maxAttempts?: number; requiredTextKey?: string } = {}
) {
  const { maxAttempts = 2, requiredTextKey } = options;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await ai.models.generateContent(params);
      const rawText = extractResponseText(response);
      const parsed = parseGeminiJson(rawText);

      if (
        !parsed ||
        typeof parsed !== "object" ||
        (requiredTextKey &&
          (typeof parsed[requiredTextKey] !== "string" || !parsed[requiredTextKey].trim()))
      ) {
        throw new Error(`Incomplete structured response (missing ${requiredTextKey || "fields"}).`);
      }

      return parsed;
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isAuthOrConfig =
        msg.includes("API_KEY_INVALID") ||
        msg.includes("PERMISSION_DENIED") ||
        msg.includes("GEMINI_API_KEY") ||
        msg.includes("400") ||
        msg.includes("403");
      if (isAuthOrConfig || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 400 * attempt));
    }
  }
  throw lastError;
}

function formatGeminiError(err: unknown) {
  const raw = err instanceof Error ? err.message : "Friday could not process your request right now.";
  if (raw.includes("API_KEY_INVALID") || raw.includes("PERMISSION_DENIED")) {
    return "Your Gemini API key appears invalid or lacks permission. Please verify it in Settings > Secrets.";
  }
  if (raw.includes("RESOURCE_EXHAUSTED") || raw.includes("429")) {
    return "Friday AI quota is temporarily full. Please wait a moment or check your billing-enabled key in Settings > Secrets.";
  }
  return raw;
}

const ADMIN_SESSION_SECRET =
  (process.env.ADMIN_SESSION_SECRET || "").trim() || crypto.randomBytes(32).toString("hex");
const ADMIN_SESSION_TTL_MS = 8 * 60 * 60 * 1000;

interface ClaimedAdminRecord {
  username: string;
  salt: string;
  hashHex: string;
}

let claimedAdmin: ClaimedAdminRecord | null = null;
const revokedAdminJtis = new Set<string>();
const authAttemptsByIp = new Map<string, { count: number; resetAt: number }>();

let clinicAdminSettings = {
  clinicNotice: "",
  opdHours: "Mon–Sat · 9:00 AM – 8:00 PM",
  deskPhone: "+91 7118-271400",
  videoBookingOpen: true,
  updatedAt: new Date().toISOString(),
};

function safeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a, "utf8").digest();
  const hashB = crypto.createHash("sha256").update(b, "utf8").digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashAdminPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function getEnvAdminCredentials() {
  const envPass = (process.env.ADMIN_PASSWORD || "").trim();
  const envUser = (process.env.ADMIN_USERNAME || "admin").trim() || "admin";
  return envPass ? { username: envUser, password: envPass } : null;
}

function checkAuthRateLimit(ip: string): boolean {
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

function issueAdminToken(username: string) {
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

function verifyAdminBearer(authHeader: string | undefined) {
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
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as {
      sub?: string;
      jti?: string;
      exp?: number;
    };
    if (!parsed.sub || !parsed.jti || typeof parsed.exp !== "number") return null;
    if (parsed.exp <= Date.now()) return null;
    if (revokedAdminJtis.has(parsed.jti)) return null;
    return { username: parsed.sub, jti: parsed.jti, exp: parsed.exp };
  } catch {
    return null;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      assistant: "Friday",
      geminiConfigured: Boolean(resolveGeminiKey()),
    });
  });

  // --- Server-Side Admin Dashboard Authentication & Controls ---
  app.get("/api/admin/status", (_req, res) => {
    const envCreds = getEnvAdminCredentials();
    const envLocked = Boolean(envCreds);
    const configured = envLocked || Boolean(claimedAdmin);
    res.json({
      configured,
      envLocked,
      requiresSetup: !configured,
    });
  });

  // One-time atomic first-run admin credential claim (locked once claimed or when ADMIN_PASSWORD env is set)
  app.post("/api/admin/setup", (req, res) => {
    const ip = req.ip || "unknown";
    if (!checkAuthRateLimit(ip)) {
      return res.status(429).json({ error: "Too many attempts. Please wait a few minutes." });
    }
    if (getEnvAdminCredentials() || claimedAdmin) {
      return res.status(403).json({ error: "Admin login is already configured. Please sign in." });
    }
    const username = typeof req.body?.username === "string" ? req.body.username.trim() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";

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
  });

  app.post("/api/admin/login", (req, res) => {
    const ip = req.ip || "unknown";
    if (!checkAuthRateLimit(ip)) {
      return res.status(429).json({ error: "Too many login attempts. Please wait a few minutes." });
    }

    const username = typeof req.body?.username === "string" ? req.body.username.trim() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";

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
      return res.json({ token, username: envCreds.username, expiresAt, envLocked: true });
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
    return res.json({ token, username: claimedAdmin.username, expiresAt, envLocked: false });
  });

  app.get("/api/admin/session", (req, res) => {
    const session = verifyAdminBearer(req.headers.authorization);
    if (!session) {
      return res.status(401).json({ authenticated: false });
    }
    return res.json({
      authenticated: true,
      username: session.username,
      expiresAt: session.exp,
      envLocked: Boolean(getEnvAdminCredentials()),
    });
  });

  app.post("/api/admin/logout", (req, res) => {
    const session = verifyAdminBearer(req.headers.authorization);
    if (session) {
      revokedAdminJtis.add(session.jti);
    }
    return res.json({ ok: true });
  });

  app.post("/api/admin/change-password", (req, res) => {
    const session = verifyAdminBearer(req.headers.authorization);
    if (!session) {
      return res.status(401).json({ error: "Admin session expired. Please sign in again." });
    }
    if (getEnvAdminCredentials()) {
      return res.status(403).json({
        error: "Admin credentials are managed via server environment secrets (ADMIN_PASSWORD).",
      });
    }

    const nextUsername =
      typeof req.body?.username === "string" && req.body.username.trim()
        ? req.body.username.trim()
        : session.username;
    const nextPassword = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";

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
    return res.json({ token, username: nextUsername, expiresAt });
  });

  app.get("/api/admin/settings", (req, res) => {
    const session = verifyAdminBearer(req.headers.authorization);
    if (!session) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    return res.json({ settings: clinicAdminSettings });
  });

  app.put("/api/admin/settings", (req, res) => {
    const session = verifyAdminBearer(req.headers.authorization);
    if (!session) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { clinicNotice, opdHours, deskPhone, videoBookingOpen } = req.body ?? {};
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
    return res.json({ settings: clinicAdminSettings });
  });

  // Friday AI — Interactive App Guide, Care Concierge, and Everyday Home Therapy / OTC Guidance
  app.post("/api/friday/chat", async (req, res) => {
    try {
      const {
        message,
        history = [],
        currentRoute = "/",
        userRole = "guest",
        userName = "",
        doctors = [],
      } = req.body ?? {};

      if (!message || typeof message !== "string" || !message.trim()) {
        return res.status(400).json({ error: "Please enter a message for Friday." });
      }

      const ai = getGeminiClient();

      const rosterSummary = Array.isArray(doctors)
        ? doctors
            .slice(0, 18)
            .map(
              (d) =>
                `- ${d.name} (id: ${d.id}, specialty: ${d.specialization}, clinic: ${d.clinicName || "DoctorCare+ Center"}, city: ${d.city || "India"}, fee: ₹${d.consultationFee || 700}, video: ${d.videoAvailable ? "yes" : "no"}, availableToday: ${d.isAvailableToday !== false ? "yes" : "no"}, rating: ${d.rating || 4.9})`
            )
            .join("\n")
        : "";

      const systemInstruction = `You are Friday, a warm, natural, human-like healthcare companion built into DoctorCare+ (headquartered in Kalmeshwar, Nagpur, Maharashtra).

CONVERSATION RULES (FOLLOW STRICTLY):
1. Reply naturally to EVERY word, greeting, question, or casual comment the user sends — never limit yourself to only app replies. If the user says something different, respond specifically and naturally to what they actually said. Match their language (English or light Hinglish if they write in Hinglish).
2. KEEP EVERY REPLY SHORT (1 to 3 short sentences, under 45 words). NEVER dump long passages or big blocks of text at once. Work in small, natural back-and-forth steps.
3. STEP-BY-STEP MEDICAL FLOW:
   - Step 1 (User mentions a symptom without asking for medicine): Give brief empathy + 1–2 quick soothing tips in homeTherapy (leave otcMedicineInfo empty for now), and ask 1–2 short follow-up questions (e.g., how many days, fever/severity, or age/allergies).
   - Step 2 (User asks about medicine OR answers your follow-up): Give clear, concise educational OTC medicine guidance in otcMedicineInfo (1–2 common options with brief safety precaution — never prescribe for emergencies or pregnancy/infants), then briefly ask 1 clarifying question (like allergies/duration) OR ask if they'd like a matching doctor suggestion.
   - Step 3 (User says yes to doctors or asks to book): Recommend 1–2 matching doctors from the Live Doctor Roster below (with city & fee in ₹) and populate suggestedAction to book them.
   - Emergency red flags (chest pain, breathing trouble, fainting, heavy bleeding, stroke signs): Immediately tell them in 2 urgent sentences to call 108 / 112 or visit the nearest ER, and leave otcMedicineInfo empty.
4. App Help: You also know DoctorCare+ routes ("/", "/book", "/doctor/:id", "/patient/dashboard", "/register-doctor", "/doctor-dashboard", "/add-clinic", "/login"). Only mention them when relevant.

Current context:
- User route: ${currentRoute}
- User role: ${userRole}${userName ? ` (${userName})` : ""}
- Live Doctor Roster:
${rosterSummary || "General Medicine, Cardiology, Gynecology, Pediatrics, Dermatology, Dentistry, Neurology, Orthopedics, Psychiatry, Ophthalmology available."}

Always populate a concise, natural reply (1–3 short sentences) and 2–3 short tap-ready quickReplies that advance the conversation one small step at a time.`;

      const conversationText = [
        ...(Array.isArray(history)
          ? history.slice(-12).map((m) => `${m.role === "user" ? "User" : "Friday"}: ${m.text}`)
          : []),
        `User: ${message.trim()}`,
      ].join("\n");

      let parsed: Record<string, unknown>;
      try {
        parsed = await generateJsonWithRetry(
          ai,
          {
            model: "gemini-4-hydrogen",
            contents: conversationText,
            config: {
              systemInstruction,
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  reply: {
                    type: Type.STRING,
                    description:
                      "Friday's complete, helpful, empathetic multi-sentence response directly answering the user.",
                  },
                  homeTherapy: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description:
                      "Optional 2-3 safe home therapy steps when the user asks about a mild symptom.",
                  },
                  otcMedicineInfo: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        typicalUse: { type: Type.STRING },
                        precaution: { type: Type.STRING },
                      },
                      required: ["name", "typicalUse", "precaution"],
                    },
                    description:
                      "Optional 1-2 general OTC medicine educational notes with precautions for mild everyday issues.",
                  },
                  suggestedAction: {
                    type: Type.OBJECT,
                    properties: {
                      label: { type: Type.STRING },
                      route: { type: Type.STRING },
                      doctorId: { type: Type.STRING },
                      specialty: { type: Type.STRING },
                    },
                  },
                  quickReplies: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: ["reply", "quickReplies"],
              },
            },
          },
          { maxAttempts: 2, requiredTextKey: "reply" }
        );
      } catch (structuredErr) {
        const errMsg = structuredErr instanceof Error ? structuredErr.message : String(structuredErr);
        const isFatalAuthOrQuota =
          errMsg.includes("API_KEY_INVALID") ||
          errMsg.includes("PERMISSION_DENIED") ||
          errMsg.includes("RESOURCE_EXHAUSTED") ||
          errMsg.includes("429") ||
          errMsg.includes("403");
        if (isFatalAuthOrQuota) {
          throw structuredErr;
        }
        // Fallback to direct text generation so Gemini still returns a rich natural reply
        const textResponse = await ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: conversationText,
          config: {
            systemInstruction: `${systemInstruction}\nRespond in clear plain text with practical steps or doctor options (no JSON formatting).`,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        });
        const plainReply = extractResponseText(textResponse);
        if (!plainReply) {
          throw structuredErr;
        }
        parsed = {
          reply: plainReply,
          homeTherapy: [],
          otcMedicineInfo: [],
          quickReplies: [
            "Book a video consultation",
            "Find doctors in Kalmeshwar, Nagpur",
            "Mild headache & cold care",
          ],
        };
      }

      return res.json(parsed);
    } catch (err) {
      const msg = formatGeminiError(err);
      if (err instanceof MissingGeminiKeyError) {
        console.warn("[Friday Chat] Missing GEMINI_API_KEY in environment.");
        return res.status(503).json({ error: msg, code: "MISSING_API_KEY" });
      }
      console.error("[Friday Chat Error]", msg);
      return res.status(502).json({ error: msg });
    }
  });

  // Friday AI — Symptom Triage + Normal-Problem Home Therapy & OTC Guidance
  app.post("/api/friday/symptom-guide", async (req, res) => {
    try {
      const { symptoms, doctors = [] } = req.body ?? {};
      if (!symptoms || typeof symptoms !== "string" || symptoms.trim().length < 3) {
        return res.status(400).json({ error: "Please describe your symptoms in a few words." });
      }

      const ai = getGeminiClient();
      const specialties = Array.isArray(doctors)
        ? [...new Set(doctors.map((d) => d.specialization).filter(Boolean))]
        : [
            "General Medicine",
            "Cardiology",
            "Neurology",
            "Pediatrics",
            "Orthopedics",
            "Dermatology",
            "Gynecology",
            "Dentistry",
            "Psychiatry",
            "Ophthalmology",
          ];

      const parsed = await generateJsonWithRetry(ai, {
        model: "gemini-4-hydrogen",
        contents: `Patient symptom description: "${symptoms.trim()}". Available specialties: ${specialties.join(", ")}.`,
        config: {
          systemInstruction:
            "You are Friday, DoctorCare+'s AI symptom guide. Evaluate the symptoms: (1) Pick the closest matching specialty from the available list. (2) Set severityLevel to 'Mild / Everyday Care', 'Moderate — Book Specialist', or 'Urgent — Seek Immediate Care'. (3) For Mild / Everyday Care problems, provide 3 practical homeTherapy steps and 2 general educational OTC medicine use notes (active ingredient, typical purpose, label safety precaution). For Urgent cases, leave otcMedicineInfo empty and advise immediate emergency evaluation. (4) Provide 3 visit prepChecklist tips and a clear medical disclaimer.",
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommendedSpecialty: { type: Type.STRING },
              urgency: { type: Type.STRING },
              severityLevel: { type: Type.STRING },
              summary: { type: Type.STRING },
              homeTherapy: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              otcMedicineInfo: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    typicalUse: { type: Type.STRING },
                    precaution: { type: Type.STRING },
                  },
                  required: ["name", "typicalUse", "precaution"],
                },
              },
              prepChecklist: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              visitModeSuggestion: { type: Type.STRING },
              disclaimer: { type: Type.STRING },
            },
            required: [
              "recommendedSpecialty",
              "urgency",
              "severityLevel",
              "summary",
              "homeTherapy",
              "otcMedicineInfo",
              "prepChecklist",
              "visitModeSuggestion",
              "disclaimer",
            ],
          },
        },
      }, { maxAttempts: 2, requiredTextKey: "summary" });

      return res.json(parsed);
    } catch (err) {
      const msg = formatGeminiError(err);
      if (err instanceof MissingGeminiKeyError) {
        console.warn("[Friday Symptom Guide] Missing GEMINI_API_KEY in environment.");
        return res.status(503).json({ error: msg, code: "MISSING_API_KEY" });
      }
      console.error("[Friday Symptom Guide Error]", msg);
      return res.status(502).json({ error: msg });
    }
  });

  // Friday AI — Physician Pre-Visit Clinical Brief
  app.post("/api/friday/doctor-brief", async (req, res) => {
    try {
      const { patientName, symptoms, specialty, visitType } = req.body ?? {};
      const ai = getGeminiClient();

      const parsed = await generateJsonWithRetry(ai, {
        model: "gemini-4-hydrogen",
        contents: `Patient: ${patientName || "Patient"}\nSpecialty: ${specialty || "General Medicine"}\nVisit Mode: ${visitType || "in-person"}\nReported Reason / Symptoms: ${symptoms || "Routine follow-up consultation"}`,
        config: {
          systemInstruction:
            "You are Friday, an AI clinical workflow assistant for physicians on DoctorCare+. Generate a concise, structured pre-visit consultation prep brief: 3 targeted intake questions, 2 key red-flag checks, and a suggested consultation focus note.",
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              focusSummary: { type: Type.STRING },
              intakeQuestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              redFlagChecks: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ["focusSummary", "intakeQuestions", "redFlagChecks"],
          },
        },
      }, { maxAttempts: 2, requiredTextKey: "focusSummary" });

      return res.json(parsed);
    } catch (err) {
      const msg = formatGeminiError(err);
      if (err instanceof MissingGeminiKeyError) {
        console.warn("[Friday Doctor Brief] Missing GEMINI_API_KEY in environment.");
        return res.status(503).json({ error: msg, code: "MISSING_API_KEY" });
      }
      console.error("[Friday Doctor Brief Error]", msg);
      return res.status(502).json({ error: msg });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: process.env.DISABLE_HMR !== "true",
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*splat}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`DoctorCare+ server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
