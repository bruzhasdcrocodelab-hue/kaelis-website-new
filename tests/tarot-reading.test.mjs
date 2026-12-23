import { localeUrl } from "./routing-fixture.mjs";
import { bindEnv } from "./env-fixture.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import ts from "typescript";

const moduleUrl = source => `data:text/javascript;base64,${Buffer.from(ts.transpileModule(bindEnv(source), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 } }).outputText).toString("base64")}`;
let calls = [];
globalThis.__tarotFetch = async (path, init) => { calls.push({ path, init }); return Response.json({ data: fixture }); };
globalThis.__tarotFetchV2 = async (path, init) => { calls.push({ path, init, version: 2 }); return Response.json({ data: speakerFixture }); };
const source = (await readFile(new URL("../src/lib/tarot/reading.ts", import.meta.url), "utf8"))
  .replace('import { apiFetch, apiV2Fetch } from "../api";', 'const apiFetch = (...args) => globalThis.__tarotFetch(...args); const apiV2Fetch = (...args) => globalThis.__tarotFetchV2(...args);');
const api = await import(moduleUrl(source));
const deck = moduleUrl(await readFile(new URL("../src/lib/tarotDeck.ts", import.meta.url), "utf8"));
const presentation = await import(moduleUrl((await readFile(new URL("../src/lib/tarot/cardPresentation.ts", import.meta.url), "utf8")).replace('"../tarotDeck"', JSON.stringify(deck)).replace('"../../lang/locales"', JSON.stringify(localeUrl))));
const fixture = { id: 10, chat_id: 20, question: "A question", tarot: { id: 1, matrix: { 1: [3, 2], S: [1, 0] } },
  cards: [{ name: "The Fool", image: "https://example.test/fool.png", description: "Description", position: "S", orientation: false },
    { name: "Ace of Cups", image: "https://example.test/ace.png", description: "Second", position: 1, orientation: true }], reading: null };
const speakerFixture = [{ id: 4, name: "Analyst", icon: "<svg></svg>", img: "https://example.test/analyst.png",
  access: { is_available: true, need_new_plan: false, paywall_id: null } }];
const v2ReadingFixture = {
  id: 10,
  chat_id: 20,
  question: "A question",
  spread: { id: 1, matrix: { 1: [3, 2], S: [1, 0] } },
  cards: fixture.cards,
  reading: null,
  answer_status: "locked",
};

test("question validation and integer API payload", () => {
  assert.throws(() => api.readingPayload("  \n", "1", "2", "3"));
  assert.deepEqual(api.readingPayload(" question ", "1", "2", "3"), { question: "question", category_id: 1, spread_id: 2, speaker_id: 3 });
  assert.throws(() => api.readingPayload("question", "bad", "2", "3"));
});
test("creation uses the v2 endpoint, payload fields and response contract", async () => {
  calls = [];
  globalThis.__tarotFetchV2 = async (path, init) => {
    calls.push({ path, init, version: 2 });
    return Response.json({ data: v2ReadingFixture });
  };
  const reading = await api.createReading(api.readingPayload("question", "3", "1", "4"), "uk", new AbortController().signal);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].path, "/tarot/readings");
  assert.equal(calls[0].version, 2);
  assert.equal(calls[0].init.method, "POST");
  assert.equal(calls[0].init.headers["Accept-Language"], "uk");
  assert.deepEqual(JSON.parse(calls[0].init.body), { question: "question", category_id: 3, spread_id: 1, speaker_id: 4 });
  assert.equal(reading.id, "10");
  assert.equal(reading.chat_id, "20");
  assert.equal(reading.tarot.id, "1");
  assert.equal(reading.cards.length, 2);
});
test("speakers use the v2 plural endpoint and normalize v2 fields", async () => {
  calls = [];
  globalThis.__tarotFetchV2 = async (path, init) => { calls.push({ path, init, version: 2 }); return Response.json({ data: speakerFixture }); };
  const speakers = await api.loadSpeakers("uk", new AbortController().signal);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].path, "/tarot/speakers");
  assert.equal(calls[0].version, 2);
  assert.equal(calls[0].init.headers["Accept-Language"], "uk");
  assert.deepEqual(speakers, [{ ...speakerFixture[0], id: "4" }]);
});
test("creation preserves onboarding failures from v2 without retrying on v1", async () => {
  calls = [];
  globalThis.__tarotFetchV2 = async (path, init) => {
    calls.push({ path, init, version: 2 });
    return Response.json({ message: "TAROT_PLAN_REQUIRED", error: { code: "TAROT_PLAN_REQUIRED", details: { paywall_id: 7 } } }, { status: 403 });
  };
  await assert.rejects(
    api.createReading(api.readingPayload("question", "3", "1", "4"), "en", new AbortController().signal),
    error => error.status === 403 && error.message === "TAROT_PLAN_REQUIRED" && error.responseBody.error.details.paywall_id === 7,
  );
  assert.equal(calls.length, 1);
  assert.equal(calls[0].path, "/tarot/readings");
  assert.equal(calls[0].version, 2);
});
test("answer generation uses the v2 answer action and polling reads the v2 resource", async () => {
  calls = [];
  globalThis.__tarotFetchV2 = async (path, init) => {
    calls.push({ path, init, version: 2 });
    return Response.json({ data: { ...v2ReadingFixture, answer_status: path.endsWith("/answer") ? "pending" : "ready" } });
  };
  const signal = new AbortController().signal;
  const requested = await api.requestReadingAnswer("10", "en", signal);
  const fetched = await api.fetchReading("10", "en", signal);
  assert.equal(calls[0].path, "/tarot/readings/10/answer");
  assert.equal(calls[0].init.method, "POST");
  assert.equal(calls[1].path, "/tarot/readings/10");
  assert.equal(calls[1].init.method, undefined);
  assert.equal(requested.answerStatus, "pending");
  assert.equal(fetched.answerStatus, "ready");
});
test("speaker 403 is an API failure and does not fall back to v1", async () => {
  calls = [];
  globalThis.__tarotFetchV2 = async (path, init) => {
    calls.push({ path, init, version: 2 });
    return Response.json({ message: "ONBOARDING_REQUIRED" }, { status: 403 });
  };
  await assert.rejects(api.loadSpeakers("en", new AbortController().signal), error => error.status === 403 && /ONBOARDING_REQUIRED/.test(error.message));
  assert.equal(calls.length, 1);
  assert.equal(calls[0].path, "/tarot/speakers");
  assert.equal(calls[0].version, 2);
});
test("normalizes structured JSON and plain answers but not empty or failed generation", () => {
  assert.equal(api.normalizeInterpretation(null), null);
  assert.equal(api.normalizeInterpretation({ interpretation: [] }), null);
  const message = { interpretation: [{ title: "Meaning", text: "Real answer" }], cards: [{ position: "S", text: "Specific meaning" }] };
  assert.deepEqual(api.normalizeInterpretation(JSON.stringify(message)), { sections: message.interpretation, cards: message.cards });
  assert.equal(api.normalizeInterpretation("Plain answer").sections[0].text, "Plain answer");
  assert.throws(() => api.normalizeInterpretation({ status: "failed" }));
  assert.throws(() => api.normalizeInterpretation('{"broken"'));
});
test("cards keep server positions including S regardless of array order", () => {
  const reading = api.normalizeReading(fixture);
  const cards = presentation.presentCards(reading, "en");
  assert.equal(cards[0].position, "S");
  assert.deepEqual(cards.map(c => [c.x, c.y]), [[0, 0], [2, 2]]);
  assert.equal(cards[0].image, "/images/cards/deck/the-fool.png");
  assert.equal(cards[1].image, "/images/cards/deck/ace-of-cups.png");
  reading.reading = { sections: [{ title: "", text: "Answer" }], cards: [{ position: "S", text: "Personal interpretation" }] };
  assert.equal(presentation.presentCards(reading, "en")[0].description, "Description\n\nPersonal interpretation");
});
test("unknown artwork does not substitute another card; localized names resolve", () => {
  const reading = api.normalizeReading(fixture);
  reading.cards[0].name = "Шут";
  assert.equal(presentation.presentCards(reading, "ru")[0].missingArt, false);
  reading.cards[0].name = "An unknown card";
  const card = presentation.presentCards(reading, "en")[0];
  assert.equal(card.missingArt, true);
  assert.equal(card.name.en, "An unknown card");
});
test("stable backend artwork filenames map to local assets across locales", () => {
  const reading = api.normalizeReading(fixture);
  reading.cards[0].name = "A localized name";
  reading.cards[0].image = "https://stagtest.kaelisai.com/image/decks/our_cards/Pentacles14.png";
  reading.cards[1].image = "https://stagtest.kaelisai.com/image/decks/our_cards/12-TheHangedMan.png";
  const cards = presentation.presentCards(reading, "uk");
  assert.equal(cards[0].image, "/images/cards/deck/king-of-pentacles.png");
  assert.equal(cards[1].image, "/images/cards/deck/the-hanged-man.png");
});
test("locale changes preserve server card names, base descriptions and AI text", () => {
  const reading = api.normalizeReading(fixture);
  reading.reading = { sections: [{ title: "Answer", text: "Original AI answer" }], cards: [{ position: "S", text: "Original card interpretation" }] };
  const before = JSON.stringify(reading);
  const english = presentation.presentCards(reading, "en")[0];
  const ukrainian = presentation.presentCards(reading, "uk")[0];
  assert.equal(english.name.en, ukrainian.name.uk);
  assert.equal(ukrainian.description, "Description\n\nOriginal card interpretation");
  assert.equal(ukrainian.image, english.image);
  assert.equal(ukrainian.reversed, english.reversed);
  assert.equal(JSON.stringify(reading), before);
});

test("card descriptions handle pending and missing text without empty paragraphs", () => {
  const reading = api.normalizeReading(fixture);
  assert.equal(presentation.presentCards(reading, "en")[0].description, "Description");
  reading.cards[0].description = null;
  assert.equal(presentation.presentCards(reading, "en")[0].description, "");
  reading.reading = { sections: [{ title: "", text: "Answer" }], cards: [{ position: "S", text: "AI text" }] };
  assert.equal(presentation.presentCards(reading, "en")[0].description, "AI text");
  assert.equal(presentation.presentCards(reading, "en")[1].description, "Second");
});
test("rejects missing, duplicated and unmapped cards instead of inventing a layout", () => {
  assert.throws(() => api.normalizeReading({ ...fixture, cards: [fixture.cards[0]] }));
  assert.throws(() => api.normalizeReading({ ...fixture, cards: [fixture.cards[0], fixture.cards[0]] }));
  assert.throws(() => api.normalizeReading({ ...fixture, tarot: { id: 1, matrix: { 1: [0, NaN] } } }));
});
