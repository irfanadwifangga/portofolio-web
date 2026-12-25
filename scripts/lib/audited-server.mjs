// What the scripts that open the built site need from its server.

/**
 * Why the site at an address cannot be audited, or null.
 *
 * A server that keeps running during a build goes on sending its old pages, and
 * the styles and scripts they ask for are gone. Everything then fails for a
 * reason that has nothing to do with the site.
 */
export async function serverProblem(base) {
  let html;
  try {
    html = await (await fetch(base)).text();
  } catch {
    return `Nothing answers at ${base}. Start the built site in another terminal: bun run start -p 3300`;
  }
  for (const file of new Set(html.match(/\/_next\/static\/[^"\\\s]+\.(?:css|js)[^"\\\s]*/g))) {
    if (!(await fetch(new URL(file, base))).ok) {
      return `The server at ${base} is older than the last build: ${file} is gone. Stop it with Ctrl+C and start it again.`;
    }
  }
  return null;
}

/** Ends the script with an explanation when the site cannot be audited. */
export async function needServer(base) {
  const problem = await serverProblem(base);
  if (!problem) return;
  console.error(problem);
  process.exit(1);
}
