import assert from "node:assert/strict";
import { after, before, test } from "node:test";

process.env.VERCEL = "1";
process.env.CLIENT_URL = "https://configured-one.example, https://configured-two.example/";

const { default: app } = await import("../server.js");
const server = app.listen(0, "127.0.0.1");

before(
  () =>
    new Promise((resolve, reject) => {
      server.once("listening", resolve);
      server.once("error", reject);
    })
);

after(
  () =>
    new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    })
);

const baseUrl = () => `http://127.0.0.1:${server.address().port}`;

test("GET / returns the API status without accessing the database", async () => {
  const response = await fetch(baseUrl());

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    message: "CollabSphere API is running",
    status: "OK",
  });
});

async function preflight(path, origin) {
  return fetch(`${baseUrl()}${path}`, {
    method: "OPTIONS",
    headers: {
      Origin: origin,
      "Access-Control-Request-Method": "POST",
      "Access-Control-Request-Headers": "content-type,authorization",
    },
  });
}

test("the deployed Vercel origin passes the /api preflight", async () => {
  const origin = "https://coll-flow-ib77.vercel.app";
  const response = await preflight("/api", origin);

  assert.equal(response.status, 204);
  assert.equal(response.headers.get("access-control-allow-origin"), origin);
  assert.equal(response.headers.get("access-control-allow-credentials"), "true");
  assert.match(response.headers.get("access-control-allow-methods"), /POST/);

  const allowedHeaders = response.headers
    .get("access-control-allow-headers")
    .toLowerCase();
  assert.match(allowedHeaders, /content-type/);
  assert.match(allowedHeaders, /authorization/);
  assert.notEqual(response.headers.get("access-control-allow-origin"), "*");
});

test("auth route preflight completes before authentication middleware", async () => {
  const response = await preflight(
    "/api/auth/login",
    "https://coll-flow-ib77.vercel.app"
  );

  assert.equal(response.status, 204);
});

test("comma-separated CLIENT_URL entries are allowed and normalized", async () => {
  for (const origin of [
    "https://configured-one.example",
    "https://configured-two.example",
  ]) {
    const response = await preflight("/api", origin);
    assert.equal(response.status, 204);
    assert.equal(response.headers.get("access-control-allow-origin"), origin);
  }
});

test("local development origins remain allowed", async () => {
  const origin = "http://localhost:5173";
  const response = await preflight("/api", origin);

  assert.equal(response.status, 204);
  assert.equal(response.headers.get("access-control-allow-origin"), origin);
});

test("unlisted origins are denied without wildcard CORS headers", async () => {
  const response = await preflight("/api", "https://unlisted.example");

  assert.equal(response.status, 403);
  assert.equal(response.headers.get("access-control-allow-origin"), null);
});
