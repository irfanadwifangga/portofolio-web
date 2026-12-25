import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { serverProblem } from "../scripts/lib/audited-server.mjs";

/** Runs with the address of a page that asks for a style and a script, of which only some are there. */
async function withServer(files, run) {
  const server = createServer(({ url }, response) => {
    if (url === "/") {
      response.end('<link rel="stylesheet" href="/_next/static/a.css"/><script src="/_next/static/b.js?dpl=1" async=""></script>');
      return;
    }
    response.statusCode = files.includes(url) ? 200 : 500;
    response.end();
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    await run(`http://127.0.0.1:${server.address().port}`);
  } finally {
    server.closeAllConnections();
    server.close();
  }
}

test("a server that has everything its page asks for can be audited", () =>
  withServer(["/_next/static/a.css", "/_next/static/b.js?dpl=1"], async (base) => {
    assert.equal(await serverProblem(base), null);
  }));

test("a server from before the last build is told apart, and what to do is said", () =>
  withServer(["/_next/static/b.js?dpl=1"], async (base) => {
    const problem = await serverProblem(base);
    assert.match(problem, /older than the last build/);
    assert.ok(problem.includes(base), problem);
    assert.ok(problem.includes("/_next/static/a.css"), problem);
    assert.match(problem, /start it again/);
  }));

test("an address where nothing answers is not mistaken for an old server", async () => {
  let gone;
  await withServer([], async (base) => {
    gone = base;
  });
  const problem = await serverProblem(gone);
  assert.match(problem, /Nothing answers/);
  assert.ok(problem.includes("bun run start"), problem);
});
