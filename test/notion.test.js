import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { normalizeNotionId } from "../src/notion.js";

describe("normalizeNotionId", () => {
  it("accepts a URL or a bare 32-character id", () => {
    const id = "a1b2c3d4e5f60718293a4b5c6d7e8f90";
    const dashed = "a1b2c3d4-e5f6-0718-293a-4b5c6d7e8f90";
    assert.equal(normalizeNotionId(id), dashed);
    assert.equal(
      normalizeNotionId(`https://www.notion.so/Hospitality-${id}`),
      dashed,
    );
    assert.equal(normalizeNotionId(dashed), dashed);
  });
});
