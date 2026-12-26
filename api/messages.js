import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "./_lib/firebaseAdmin.js";
import { listGuestbookMessages, validateGuestbookMessage } from "./_lib/messages.js";
import { assertOrigin, checkMessageRateLimit, sendError } from "./_lib/security.js";

const MAX_BODY_BYTES = 5000;

export default async function handler(request, response) {
  response.setHeader("Cache-Control", "no-store");
  if (request.method !== "GET" && request.method !== "POST") {
    response.setHeader("Allow", "GET, POST");
    return response.status(405).json({ error: "Método não permitido." });
  }

  try {
    if (request.method === "GET") {
      const messages = await listGuestbookMessages(adminDb().collection("birthdayMessages"));
      return response.status(200).json({ messages });
    }

    assertOrigin(request);
    await checkMessageRateLimit(request);

    const body = request.body;
    if (!body || typeof body !== "object" || Array.isArray(body)
      || Buffer.byteLength(JSON.stringify(body), "utf8") > MAX_BODY_BYTES) {
      return response.status(400).json({ error: "A cartinha está vazia ou é muito grande." });
    }
    const validated = validateGuestbookMessage(body);
    if (validated.error) return response.status(400).json({ error: validated.error });

    const createdAt = new Date().toISOString();
    const document = await adminDb().collection("birthdayMessages").add({
      ...validated.data,
      createdAt: FieldValue.serverTimestamp(),
    });
    return response.status(201).json({
      message: { id: document.id, ...validated.data, createdAt },
    });
  } catch (error) {
    return sendError(response, error);
  }
}
