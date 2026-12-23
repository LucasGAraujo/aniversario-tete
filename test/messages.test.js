import test from "node:test";
import assert from "node:assert/strict";
import { validateGuestbookMessage } from "../api/_lib/messages.js";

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
