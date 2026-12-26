const MAX_NAME_LENGTH = 40;
const MAX_MESSAGE_LENGTH = 400;

export async function listGuestbookMessages(collection) {
  const snapshot = await collection.get();
  return snapshot.docs.flatMap((document) => {
    const data = document.data();
    if (typeof data.name !== "string" || typeof data.message !== "string") return [];
    const value = typeof data.createdAt?.toDate === "function"
      ? data.createdAt.toDate()
      : data.createdAt;
    const date = value instanceof Date ? value : typeof value === "string" ? new Date(value) : null;
    return [{
      id: document.id,
      name: data.name,
      message: data.message,
      createdAt: date && !Number.isNaN(date.getTime()) ? date.toISOString() : null,
    }];
  }).sort((a, b) => {
    if (a.createdAt === null) return b.createdAt === null ? 0 : 1;
    if (b.createdAt === null) return -1;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function validateGuestbookMessage(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { error: "Confira os dados da cartinha e tente novamente." };
  }
  if (Object.keys(input).some((key) => key !== "name" && key !== "message")) {
    return { error: "A cartinha contém dados inválidos." };
  }

  const name = typeof input.name === "string"
    ? input.name.trim().replace(/\s+/g, " ")
    : "";
  if (name.length < 2) return { error: "Escreva seu nome ou apelido." };
  if (name.length > MAX_NAME_LENGTH) return { error: "O nome deve ter até 40 caracteres." };

  const message = typeof input.message === "string"
    ? input.message.replace(/\r\n?/g, "\n").trim()
    : "";
  if (!message) return { error: "Escreva uma cartinha para a Tete." };
  if (message.length > MAX_MESSAGE_LENGTH) {
    return { error: "A cartinha deve ter até 400 caracteres." };
  }
  if (/[\u0000-\u0008\u000B-\u001F\u007F]/.test(message)) {
    return { error: "A cartinha contém caracteres inválidos." };
  }

  return { data: { name, message } };
}
