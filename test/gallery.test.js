import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

test("gallery image URLs use normalized names and point to local files", () => {
  const indexUrl = new URL("../index.html", import.meta.url);
  const html = readFileSync(indexUrl, "utf8");
  const sources = [...html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)]
    .map((match) => match[1]);

  assert.ok(sources.length > 0, "A galeria deve conter imagens.");
  for (const source of sources) {
    const path = decodeURIComponent(source);
    assert.equal(path, path.normalize("NFC"), `URL não normalizada: ${source}`);
    assert.ok(existsSync(fileURLToPath(new URL(source, indexUrl))), `Imagem não encontrada: ${source}`);
  }
});
