import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { caseStudies, caseStudyAt, experience, nextCaseStudy, projectOf, projects } from "../lib/content.ts";

/** Width and height of a WebP file, read from its header. */
function webpSize(file) {
  const bytes = readFileSync(file);
  assert.equal(bytes.toString("ascii", 8, 12), "WEBP", `${file} is not a WebP file`);
  const kind = bytes.toString("ascii", 12, 16);
  if (kind === "VP8 ") return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
  if (kind === "VP8L") {
    const bits = bytes.readUInt32LE(21);
    return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
  }
  return [bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1];
}

/** [path, value] for every { en, id } pair anywhere inside `value`. */
function pairs(value, path = "") {
  if (Array.isArray(value)) return value.flatMap((item, i) => pairs(item, `${path}[${i}]`));
  if (!value || typeof value !== "object") return [];
  if ("en" in value) return [[path, value]];
  return Object.entries(value).flatMap(([key, item]) => pairs(item, `${path}.${key}`));
}

test("the six products keep the order the owner chose", () => {
  assert.deepEqual(
    projects.map((project) => project.id),
    ["seria", "seria-store", "seria-cms", "gm-workspace", "rstpos", "kaseto"]
  );
});

test("the ten case studies keep their addresses, in the order of their products", () => {
  assert.deepEqual(
    caseStudies.map((study) => study.slug),
    [
      "seria-voting",
      "seria-payments",
      "seria-game-bridge",
      "seria-cms-announce",
      "seria-cms-cash-book",
      "gm-workspace-payroll",
      "rstpos-inventory",
      "kaseto-cancel",
      "kaseto-live-progress",
      "kaseto-retries"
    ]
  );
  assert.deepEqual(
    [...new Set(caseStudies.map((study) => study.project))],
    projects.map((project) => project.id)
  );
});

test("every text is written in both languages", () => {
  const found = pairs({ projects, caseStudies, experience });
  assert.ok(found.length > 80, `only ${found.length} pairs found`);
  for (const [path, pair] of found) {
    for (const locale of ["en", "id"]) {
      assert.equal(typeof pair[locale], "string", `${path}.${locale}`);
      assert.ok(pair[locale].trim(), `${path}.${locale} is empty`);
    }
  }
});

test("every picture is in public/ at the size the page reserves for it", () => {
  for (const { id, picture } of projects) {
    for (const { src, width, height } of [picture.wide, picture.phone].filter(Boolean)) {
      assert.deepEqual(webpSize(`public${src}`), [width, height], `${id}: ${src}`);
    }
  }
});

test("every outside link is https", () => {
  for (const { id, links } of projects) {
    for (const { href } of links) assert.equal(new URL(href).protocol, "https:", `${id}: ${href}`);
  }
});

test("a case study belongs to a product that can introduce itself", () => {
  for (const study of caseStudies) {
    assert.ok(projectOf(study).about, `${study.slug}: its product has no about text`);
    assert.equal(study.steps.length, 3, study.slug);
  }
});

test("search descriptions are long enough to say something and short enough to be shown", () => {
  for (const { slug, description } of caseStudies) {
    for (const locale of ["en", "id"]) {
      const { length } = description[locale];
      assert.ok(length >= 70 && length <= 160, `${slug} ${locale}: ${length} characters`);
    }
  }
});

test("a case study is found by its address, and an unknown address is an error", () => {
  assert.equal(caseStudyAt("rstpos-inventory").project, "rstpos");
  assert.throws(() => caseStudyAt("nope"), /nope/);
});

test("following the next case study visits all ten and comes back to the first", () => {
  const visited = [];
  let slug = caseStudies[0].slug;
  do {
    visited.push(slug);
    slug = nextCaseStudy(slug).slug;
  } while (slug !== caseStudies[0].slug && visited.length < 20);
  assert.deepEqual(visited, caseStudies.map((study) => study.slug));
});
