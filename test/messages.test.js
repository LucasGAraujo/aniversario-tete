import test from "node:test";
import assert from "node:assert/strict";
import { validateGuestbookMessage } from "../api/_lib/messages.js";
import * as messages from "../api/_lib/messages.js";

test("cleans and accepts a valid birthday letter", () => {
  const result = validateGuestbookMessage({
    name: "  Ana   Silva ",
    message: "  Feliz aniversário, Tete!  \r\nUm dia lindo pra você.  ",
  });

  assert.deepEqual(result.data, {
    name: "Ana Silva",
    message: "Feliz aniversário, Tete!  \nUm dia lindo pra você.",
  });
});

test("rejects empty, oversized, and unexpected message data", () => {
  assert.ok(validateGuestbookMessage({ name: "A", message: "Oi" }).error);
  assert.ok(validateGuestbookMessage({ name: "Ana", message: "  " }).error);
  assert.ok(validateGuestbookMessage({ name: "Ana", message: "x".repeat(401) }).error);
  assert.ok(validateGuestbookMessage({ name: "Ana", message: "Oi", admin: true }).error);
});

test("rejects invalid control characters in message text", () => {
  assert.ok(validateGuestbookMessage({ name: "Ana", message: "Olá\u0000Tete" }).error);
});

test("lists all messages including older documents without a date", async () => {
  const docs = Array.from({ length: 42 }, (_, index) => ({
    id: String(index),
    data: () => ({
      name: "Ana",
      message: `Cartinha ${index}`,
      ...(index === 0 ? {} : { createdAt: { toDate: () => new Date(index * 1000) } }),
    }),
  }));
  const collection = {
    async get() {
      return { docs };
    },
  };
  assert.equal(typeof messages.listGuestbookMessages, "function");
  const result = await messages.listGuestbookMessages(collection);
  assert.equal(result.length, 42);
  assert.equal(result[0].id, "41");
  assert.equal(result.at(-1).id, "0");
  assert.equal(result.at(-1).createdAt, null);
});
