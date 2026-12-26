import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";

test("keeps all displayed messages when a new message is submitted", async () => {
  function element() {
    return {
      children: [],
      addEventListener(event, callback) { this[event] = callback; },
      append(...children) { this.children.push(...children); },
      replaceChildren() { this.children = []; },
      reset() {},
    };
  }
  const elements = Object.fromEntries([
    "#guestbook-form", "#message-name", "#message-text", "#message-submit",
    "#guestbook-status", "#messages-loading", "#messages-empty", "#message-list",
  ].map((selector) => [selector, element()]));
  elements["#message-name"].value = "Ana";
  elements["#message-text"].value = "Parabéns";

  const existing = Array.from({ length: 41 }, (_, index) => ({
    id: String(index), name: "Ana", message: "Parabéns", createdAt: null,
  }));
  const context = {
    document: {
      querySelector: (selector) => elements[selector],
      createElement: element,
    },
    fetch: async (_url, options) => ({
      ok: true,
      json: async () => options.method === "POST"
        ? { message: { id: "new", name: "Ana", message: "Parabéns", createdAt: null } }
        : { messages: existing },
    }),
  };
  runInNewContext(await readFile(new URL("../js/guestbook.js", import.meta.url), "utf8"), context);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(elements["#message-list"].children.length, 41);
  await elements["#guestbook-form"].submit({ preventDefault() {} });
  assert.equal(elements["#message-list"].children.length, 42);
});
