
import test from "node:test";
import assert from "node:assert/strict";

import geminiRoutes from "../routes/geminiRoutes.js";
import protect from "../middleware/authMiddleware.js";
import { createGeminiHandler } from "../controllers/geminiController.js";

function responseRecorder() {
  return {
    statusCode: 200,
    body: undefined,

    status(code) {
      this.statusCode = code;
      return this;
    },

    json(body) {
      this.body = body;
      return this;
    },
  };
}

test("Gemini routes are registered behind authentication", () => {
  assert.equal(geminiRoutes.stack[0].handle, protect);

  for (const routePath of ["/explain", "/docs", "/readme"]) {
    const route = geminiRoutes.stack.find(
      (layer) => layer.route?.path === routePath
    );

    assert.ok(route, `${routePath} route should exist`);
    assert.equal(route.route.methods.post, true);
  }
});

test("Gemini rejects empty content", async () => {
  const handler = createGeminiHandler("explain");
  const res = responseRecorder();

  await handler({ body: { content: "  " } }, res);

  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /provide content/i);
});

test("Gemini rejects content exceeding 10000 characters", async () => {
  const handler = createGeminiHandler("docs");
  const res = responseRecorder();

  await handler(
    { body: { content: "a".repeat(10001) } },
    res
  );

  assert.equal(res.statusCode, 400);
});

test("Gemini successfully generates documentation", async () => {
  const previousKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = "test-only";

  const handler = createGeminiHandler("docs", () => ({
    models: {
      async generateContent({ model, contents }) {
        assert.equal(model, "gemini-3.5-flash-lite");
        assert.match(contents, /technical documentation/i);
        assert.match(contents, /React project code/i);

        return { text: "# Project Documentation" };
      },
    },
  }));

  const res = responseRecorder();

  try {
    await handler(
      { body: { content: "React project code" } },
      res
    );

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, {
      answer: "# Project Documentation",
    });
  } finally {
    if (previousKey === undefined) {
      delete process.env.GEMINI_API_KEY;
    } else {
      process.env.GEMINI_API_KEY = previousKey;
    }
  }
});

test("Gemini returns 503 when API key is missing", async () => {
  const previousKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  const handler = createGeminiHandler("readme");
  const res = responseRecorder();

  try {
    await handler(
      { body: { content: "Project details" } },
      res
    );

    assert.equal(res.statusCode, 503);
  } finally {
    if (previousKey !== undefined) {
      process.env.GEMINI_API_KEY = previousKey;
    }
  }
});
