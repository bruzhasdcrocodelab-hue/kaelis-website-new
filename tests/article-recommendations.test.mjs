import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import ts from "typescript";

const source = await readFile(new URL("../src/lib/articles/recommendations.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 },
});
const { selectArticles } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

const articles = [
  { slug: "a", tarotPageIds: ["work"] },
  { slug: "b", tarotPageIds: ["work", "career"] },
  { slug: "c", tarotPageIds: null },
  { slug: "d", tarotPageIds: ["work"] },
  { slug: "e", tarotPageIds: ["work", "career"] },
  { slug: "f", tarotPageIds: ["work"] },
  { slug: "g" },
];

test("home keeps the four newest articles in publication order", () => {
  assert.deepEqual(selectArticles(articles), articles.slice(0, 4));
});

test("a category keeps every match, including articles also tagged for a spread", () => {
  assert.deepEqual(selectArticles(articles, "work").map(a => a.slug), ["a", "b", "d", "e", "f"]);
});

test("a spread gets its exact matches first and distinct random extras", (t) => {
  const random = t.mock.method(Math, "random", () => 0);
  const first = selectArticles(articles, "career").map(a => a.slug);
  random.mock.mockImplementation(() => 0.99);
  const second = selectArticles(articles, "career").map(a => a.slug);
  assert.deepEqual(first, ["b", "e", "a", "c"]);
  assert.deepEqual(second, ["b", "e", "g", "f"]);
});

test("no matches still yields four distinct links without modifying the input", () => {
  const pool = [articles[0], ...articles];
  const result = selectArticles(Object.freeze(pool), "other");
  assert.equal(result.length, 4);
  assert.equal(new Set(result.map(a => a.slug)).size, 4);
});

test("an undersized catalog cannot produce a partial or duplicated block", () => {
  assert.deepEqual(selectArticles(articles.slice(0, 3), "work"), []);
});
