import assert from "node:assert/strict";
import test from "node:test";

const developmentPreviewMeta =
  /<meta(?=[^>]*\bname=["']codex-preview["'])(?=[^>]*\bcontent=["']development["'])[^>]*>/i;

const publicCopyLeaks = [
  "Preserve the code exactly",
  "QR CODE MONSTER",
  "placement brief",
  "Style the frame",
  "thin brass broadcast rings",
  "hourglass notch",
  "green pulse",
  "Choose the first mode",
  "approve rules",
  "Next constructive move",
];

const blockedReadinessLanguage = [
  "unverified",
  "unfinished",
  "not ready",
  "no-go",
  "pending",
  "not approved",
  "not created",
  "not published",
  "incomplete",
  "remaining gate",
  "launch is not",
];

async function getWorker() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-${Math.random()}`);
  return (await import(workerUrl.href)).default;
}

function workerEnv() {
  return {
    ASSETS: {
      fetch: async () => new Response("Not found", { status: 404 }),
    },
  };
}

const executionContext = {
  waitUntil() {},
  passThroughOnException() {},
};

async function render(path) {
  const worker = await getWorker();
  return worker.fetch(
    new Request(`http://localhost${path}`, { headers: { accept: "text/html" } }),
    workerEnv(),
    executionContext,
  );
}

function assertCleanPublicCopy(html) {
  assert.doesNotMatch(html, developmentPreviewMeta);
  for (const phrase of publicCopyLeaks) assert.ok(!html.includes(phrase), phrase);
  const lower = html.toLowerCase();
  for (const phrase of blockedReadinessLanguage) assert.ok(!lower.includes(phrase), phrase);
}

test("renders the complete public record with clean launch language", async () => {
  const response = await render("/");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assertCleanPublicCopy(html);
  assert.match(html, /Cycle One is live\./);
  assert.match(html, /LAUNCH STATUS/);
  assert.match(html, /GWdHGomLjqofUSrj3TEhinr2UaRJMzJ5o7MRZLaFpump/);
  assert.match(html, /Public white paper/);
  assert.match(html, /10,000,000/);
  assert.match(html, /Participant total/i);
  assert.match(html, /What happens now/);
  assert.match(html, /Allocation payout · awaiting completion and verification/i);
  assert.match(html, /href="\/whitepaper"/);
  assert.match(html, /href="\/plant-doctor"/);
  assert.match(html, /href="\/vape-god\/"/);
  assert.match(html, /Explore the POTIFY ecosystem/);
  assert.match(html, /href="https:\/\/green-light-pay\.replit\.app\/green-light-pay\/developer"/);
  assert.doesNotMatch(html, /\/documents\/potify-whitepaper/i);
  assert.doesNotMatch(html, /90% LP permanently locked/);
  assert.doesNotMatch(html, /launch completed/i);
});

test("renders Plant Doctor as a first-class working route", async () => {
  const response = await render("/plant-doctor");
  assert.equal(response.status, 200);

  const html = await response.text();
  assertCleanPublicCopy(html);
  assert.match(html, /POTIFY Plant Doctor/);
  assert.match(html, /Start a diagnosis/);
  assert.match(html, /Hundreds of distinct condition combinations/);
  assert.match(html, /What do you see\?/);
  assert.match(html, /Visible symptoms/);
  assert.match(html, /Evidence first\. One change at a time\./);
  assert.match(html, /href="\/vape-god\/"/);
});

test("renders an accessible web white paper", async () => {
  const response = await render("/whitepaper");
  assert.equal(response.status, 200);

  const html = await response.text();
  assertCleanPublicCopy(html);
  assert.match(html, /Community Token Launch/);
  assert.match(html, /Fixed supply and allocation/);
  assert.match(html, /Fixed USD entitlements/);
  assert.match(html, /Two approvals and a defined schedule/);
  assert.match(html, /Project links and contact/);
  assert.doesNotMatch(html, /potify-whitepaper-v1\.1\.(pdf|docx)/);
});

test("legacy public routes return visitors to the main record", async () => {
  for (const path of [
    "/chronicles",
    "/community",
    "/grow",
    "/merch",
    "/now",
    "/origins",
    "/proof",
    "/signal",
    "/solana",
    "/r/signal",
  ]) {
    const response = await render(path);
    assert.ok([307, 308].includes(response.status), `${path}: ${response.status}`);
    const location = response.headers.get("location");
    assert.ok(location, `${path}: redirect location`);
    assert.equal(new URL(location, "http://localhost").pathname, "/");
  }
});

test("printed first signal opens the card-specific status page", async () => {
  const redirect = await render("/r/drop001");
  assert.ok([307, 308].includes(redirect.status));
  const target = new URL(redirect.headers.get("location"), "http://localhost");
  assert.equal(target.pathname, "/signal/001");
  const page = await render(target.pathname);
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.match(html, /<h1[^>]*>Signal Drop 001<\/h1>/);
  assert.match(html, /Digital card available/);
  assert.match(html, /href="https:\/\/github\.com\/jonathanbabec5-hash\/potify-signal-drop\/blob\/main\/public\/drop-001\.svg"/);
});
