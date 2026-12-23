import { createHmac } from "node:crypto";
import { adminDb } from "./firebaseAdmin.js";

export function assertOrigin(request) {
  const origin = request.headers.origin;
  const allowedOrigin = process.env.PUBLIC_SITE_ORIGIN;
  if (!allowedOrigin) throw new Error("PUBLIC_SITE_ORIGIN não configurada.");
  if (!origin || origin !== allowedOrigin) {
    const error = new Error("Origem não autorizada.");
    error.status = 403;
    throw error;
  }
}

export async function checkMessageRateLimit(request) {
  const secret = process.env.RATE_LIMIT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("RATE_LIMIT_SECRET precisa ter pelo menos 32 caracteres.");
  }

  const forwarded = request.headers["x-forwarded-for"];
  const ip = request.headers["x-real-ip"]
    || (typeof forwarded === "string" ? forwarded.split(",")[0].trim() : "")
    || "unknown";
  const documentId = createHmac("sha256", secret).update(ip).digest("hex");
  const db = adminDb();
  const ref = db.collection("_birthdayGuestbookRateLimits").doc(documentId);
  const now = Date.now();
  const windowMs = 60 * 60 * 1000;

  await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    const current = snapshot.exists ? snapshot.data() : null;
    const sameWindow = current && now - current.windowStartedAt < windowMs;
    const count = sameWindow ? current.count : 0;
    if (count >= 30) {
      const error = new Error("Muitos recados enviados. Tente novamente mais tarde.");
      error.status = 429;
      throw error;
    }
    transaction.set(ref, {
      count: count + 1,
      windowStartedAt: sameWindow ? current.windowStartedAt : now,
    });
  });
}

export function sendError(response, error) {
  const status = Number.isInteger(error.status) ? error.status : 500;
  if (status === 500) console.error("Guestbook API error:", error);
  response.status(status).json({
    error: status === 500
      ? "Não foi possível concluir a solicitação. Tente novamente mais tarde."
      : error.message,
  });
}
