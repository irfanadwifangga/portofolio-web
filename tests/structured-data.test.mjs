import { test } from "node:test";
import assert from "node:assert/strict";
import { caseStudyJsonLd, jsonForScript, profileJsonLd } from "../lib/structured-data.ts";

const entry = (kind, org, en, id, end) => ({
  kind,
  org,
  role: { en, id },
  period: { start: "2020-01", end }
});

const FACTS = {
  locale: "en",
  siteUrl: "https://www.example.test",
  siteHost: "example.test",
  pageUrl: "https://www.example.test",
  title: "Jane Doe — Developer",
  description: "Builds things.",
  name: "Jane Doe",
  headline: "Developer",
  location: "Jakarta, Indonesia",
  experience: [
    entry("job", "Acme", "Consultant", "Konsultan", "present"),
    entry("freelance", "Side Client", "Freelancer", "Pekerja Lepas", "present"),
    entry("job", "Old Corp", "Intern", "Magang", "2025-06"),
    entry("education", "State Polytechnic", "Diploma", "D3", "2025-09")
  ],
  skills: ["Go", "SQL"],
  profiles: ["https://github.com/jane"]
};

const node = (facts, type) => profileJsonLd(facts)["@graph"].find((item) => item["@type"] === type);
const person = (facts) => node(facts, "ProfilePage").mainEntity;

test("the page is about the person, with the job they hold now", () => {
  const { name, jobTitle, worksFor, sameAs } = person(FACTS);
  assert.equal(name, "Jane Doe");
  assert.deepEqual(jobTitle, ["Developer", "Consultant"]);
  assert.deepEqual(worksFor, [{ "@type": "Organization", name: "Acme" }]);
  assert.deepEqual(sameAs, ["https://github.com/jane"]);
});

test("a finished job is not an employer, and a finished degree is a school attended", () => {
  const facts = { ...FACTS, experience: FACTS.experience.slice(1) };
  assert.deepEqual(person(facts).worksFor, []);
  assert.deepEqual(person(facts).jobTitle, ["Developer"]);
  assert.deepEqual(person(facts).alumniOf, [{ "@type": "CollegeOrUniversity", name: "State Polytechnic" }]);

  const studying = { ...FACTS, experience: [entry("education", "New University", "BSc", "S1", "present")] };
  assert.deepEqual(person(studying).alumniOf, []);
});

test("the Indonesian page describes itself in Indonesian and still names the whole site", () => {
  const facts = { ...FACTS, locale: "id", pageUrl: "https://www.example.test/id" };
  const page = node(facts, "ProfilePage");
  assert.equal(page.url, "https://www.example.test/id");
  assert.equal(page.inLanguage, "id");
  assert.deepEqual(page.mainEntity.jobTitle, ["Developer", "Konsultan"]);

  // Google reads the site name from the home page's URL, never a subfolder's.
  const site = node(facts, "WebSite");
  assert.equal(site.url, "https://www.example.test");
  assert.equal(site.name, "Jane Doe");
  assert.equal(site.alternateName, "example.test");
});

test("both languages describe one and the same person", () => {
  const indonesian = { ...FACTS, locale: "id", pageUrl: "https://www.example.test/id" };
  assert.equal(person(FACTS)["@id"], "https://www.example.test/#person");
  assert.equal(person(indonesian)["@id"], "https://www.example.test/#person");
});

const ARTICLE = {
  locale: "id",
  siteUrl: "https://www.example.test",
  homeUrl: "https://www.example.test/id",
  pageUrl: "https://www.example.test/id/work/one-payment",
  title: "Satu pembayaran",
  description: "Cara kerjanya.",
  name: "Jane Doe",
  product: "Toko Contoh",
  stack: ["Go", "SQL"]
};

const part = (facts, type) => caseStudyJsonLd(facts)["@graph"].find((item) => item["@type"] === type);

test("a case study is written by the person the home page is about", () => {
  const { author } = part(ARTICLE, "TechArticle");
  assert.equal(author["@id"], person(FACTS)["@id"]);
  // Search engines want these beside the id.
  assert.equal(author["@type"], "Person");
  assert.equal(author.name, "Jane Doe");
  assert.equal(author.url, "https://www.example.test");
});

test("a case study describes itself in its own language, at its own address", () => {
  const article = part(ARTICLE, "TechArticle");
  assert.equal(article.headline, "Satu pembayaran");
  assert.equal(article.description, "Cara kerjanya.");
  assert.equal(article.inLanguage, "id");
  assert.equal(article.url, "https://www.example.test/id/work/one-payment");
  assert.equal(article.isPartOf["@id"], node(FACTS, "WebSite")["@id"]);
  assert.equal(article.about.name, "Toko Contoh");
  assert.deepEqual(article.keywords, ["Go", "SQL"]);
});

test("the breadcrumb runs from the home page in that language to the case study", () => {
  assert.deepEqual(part(ARTICLE, "BreadcrumbList").itemListElement, [
    { "@type": "ListItem", position: 1, name: "Jane Doe", item: "https://www.example.test/id" },
    { "@type": "ListItem", position: 2, name: "Satu pembayaran", item: "https://www.example.test/id/work/one-payment" }
  ]);
});

test("text cannot close the script tag it is printed in", () => {
  const value = { text: "</script><img src=x>" };
  const json = jsonForScript(value);
  assert.ok(!json.includes("<"), json);
  assert.deepEqual(JSON.parse(json), value);
});
