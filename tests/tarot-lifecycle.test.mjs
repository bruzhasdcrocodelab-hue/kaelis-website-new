import { constants } from "./env-fixture.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import ts from "typescript";

const source = await readFile(new URL("../src/lib/tarot/useReading.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } });
const speakers = [{ id: "2", icon: "psychologist", name: "Psychologist" }];
const reading = { id: "10", chat_id: "20", question: "Old question", cards: [], reading: null };
const interpretation = { sections: [{ title: "", text: "Late answer" }], cards: [] };

// Exercise the hook's request lifetime without adding a React test renderer dependency.
function mount({ delayed = false, live = true } = {}) {
  const state = [], effects = [], pending = [], timers = new Set();
  const checks = [];
  let index = 0, flow, signal, finishCreate, socketClosed = 0, saved, receiveAnswer;
  let now = 0, creations = 0, answerReady = false;
  const sessionListeners = new Set();
  const publishSession = value => sessionListeners.forEach(listener => listener(value));
  const react = {
    useState(initial) {
      const slot = index++;
      if (!(slot in state)) state[slot] = initial;
      return [state[slot], next => { state[slot] = typeof next === "function" ? next(state[slot]) : next; }];
    },
    useRef(initial) {
      const slot = index++;
      return state[slot] ??= { current: initial };
    },
    useCallback(callback) { return callback; },
    useEffect(callback, deps) {
      const slot = index++;
      const previous = effects[slot];
      if (!previous || deps.some((value, i) => !Object.is(value, previous.deps[i]))) {
        pending.push(() => {
          previous?.cleanup?.();
          effects[slot] = { deps, cleanup: callback() };
        });
      }
    },
  };
  const preference = { speakerId: "2", setSpeakerId() {}, getSpeakerId: () => "2" };
  const dependencies = {
    "../config/constants": constants,
    react,
    "@/components/TarotStyleProvider": { useTarotStyle: () => preference },
    "@/lib/consent": { CONSENT_KEY: "test-consent", readConsent: () => "denied" },
    "@/lib/kaelis-ga4": { startReading: () => ({ complete: () => () => false }) },
    "./styleStore": { resolveSpeakerId: (items, id) => items.some(item => item.id === id) ? id : "" },
    "./readingSession": {
      clearReadingSession() { saved = undefined; publishSession(null); }, completeLocaleSwitch() {}, getReadingSession() { return saved; },
      hasReadingOwners() { return false; },
      isLocaleSwitchPending() { return false; }, isReadingOwnerHandedOff() { return false; }, registerReadingOwner() { return "test"; },
      resetReadingSession(_, value) { saved = value; publishSession(value); },
      setReadingSession(_, value) { saved = value; publishSession(value); },
      subscribeReadingSession(_, listener) { sessionListeners.add(listener); return () => sessionListeners.delete(listener); },
      unregisterReadingOwner() {},
      updateReadingSession(_, update) { if (saved) { saved = update(saved); publishSession(saved); } },
    },
    "./messages": { readingMessages: { en: { error: "Error", waiting: "Waiting", unavailable: "Unavailable" } } },
    "./reading": {
      loadSpeakers: async () => speakers,
      readingPayload: (...args) => args,
      createReading: async (_payload, _locale, requestSignal) => {
        creations++;
        signal = requestSignal;
        return delayed ? new Promise(resolve => { finishCreate = resolve; }) : reading;
      },
      fetchReading: async id => {
        checks.push(id);
        return { ...reading, reading: answerReady ? interpretation : null };
      },
      messagePath: url => url,
      record: value => value,
      tarotRequest: async () => ({ sender: "tarot", message: interpretation }),
      normalizeInterpretation: value => value,
      TarotError: class extends Error {},
    },
    "./socket": {
      connectReadingSocket: async (_locale, _signal, onAnswer) => {
        if (!live) throw new Error("Unavailable");
        receiveAnswer = onAnswer;
        return () => { socketClosed++; };
      },
    },
  };
  const loaded = { exports: {} };
  new Function("require", "module", "exports", "setTimeout", "clearTimeout", "Date", outputText)(
    name => dependencies[name], loaded, loaded.exports,
    (callback, delay) => {
      const timer = { callback, due: now + delay };
      timers.add(timer);
      return timer;
    },
    timer => timers.delete(timer),
    { now: () => now },
  );
  const render = (enabled = true) => {
    index = 0;
    flow = loaded.exports.useReading("en", "1", "62", enabled);
    pending.splice(0).forEach(effect => effect());
    return flow;
  };
  return {
    render, timers, checks,
    get creations() { return creations; },
    get signal() { return signal; }, get socketClosed() { return socketClosed; },
    finish() { finishCreate(reading); },
    async advanceTo(time) {
      now = time;
      for (const timer of [...timers]) {
        if (timer.due > now) continue;
        timers.delete(timer);
        timer.callback();
      }
      await new Promise(resolve => setImmediate(resolve));
    },
    async deliverAnswer() {
      receiveAnswer({ sender_type: "tarot", url_message: "/chat/20/message/30" });
      await new Promise(resolve => setImmediate(resolve));
    },
    makeAnswerReady() { answerReady = true; },
    unmount() { effects.forEach(effect => effect.cleanup?.()); },
  };
}

async function start(instance) {
  instance.render();
  await Promise.resolve();
  instance.render().setQuestion("Old question");
  const submission = instance.render().submit();
  await Promise.resolve();
  return { submission };
}

test("closing during creation aborts the socket and ignores the late response", async () => {
  const instance = mount({ delayed: true });
  const { submission } = await start(instance);
  instance.render(false);
  assert.equal(instance.signal.aborted, true);
  assert.equal(instance.socketClosed, 1);
  instance.finish();
  await submission;
  assert.equal(instance.render(false).reading, null);
  instance.unmount();
});

test("reset clears an existing reading and cancels its watchdog", async () => {
  const instance = mount();
  const { submission } = await start(instance);
  await submission;
  assert.equal(instance.render().reading.id, "10");
  assert.equal(instance.timers.size, 1);
  instance.render().reset();
  assert.equal(instance.signal.aborted, true);
  assert.equal(instance.socketClosed, 1);
  assert.equal(instance.timers.size, 0);
  assert.equal(instance.render().reading, null);
  instance.unmount();
});

test("a replacement session starts empty with the same global style, even for the same spread", async () => {
  const previous = mount({ delayed: true });
  const { submission } = await start(previous);
  previous.unmount();
  const next = mount();
  next.render();
  await Promise.resolve();
  const current = next.render();
  assert.equal(current.question, "");
  assert.equal(current.reading, null);
  assert.equal(current.speakerId, "2");
  previous.finish();
  await submission;
  assert.equal(next.render().reading, null);
  next.unmount();
});

test("starting the same question again isolates its animation from the previous attempt", async () => {
  const instance = mount();
  const { submission } = await start(instance);
  await submission;
  const first = instance.render();
  first.completeFirstCycle(first.attemptId);
  instance.render().reset();
  await first.submit(first.question);
  const replacement = instance.render();
  assert.notEqual(replacement.attemptId, first.attemptId);
  assert.equal(replacement.question, first.question);
  first.completeFirstCycle(first.attemptId);
  assert.equal(instance.render().firstCycleComplete, false);
  replacement.completeFirstCycle(replacement.attemptId);
  assert.equal(instance.render().firstCycleComplete, true);
  instance.unmount();
});

test("the wait limit stops polling and a late socket answer still completes the reading", async () => {
  const instance = mount();
  const { submission } = await start(instance);
  await submission;
  await instance.advanceTo(constants.READING_WATCHDOG_MS);
  await instance.advanceTo(constants.READING_TIMEOUT_MS);
  assert.equal(instance.render().error, "Waiting");
  assert.equal(instance.timers.size, 0);
  assert.equal(instance.socketClosed, 0);
  await instance.deliverAnswer();
  assert.equal(instance.render().error, "");
  assert.equal(instance.render().reading.reading, interpretation);
  assert.equal(instance.socketClosed, 1);
  assert.equal(instance.creations, 1);
  instance.unmount();
});

test("resuming after the wait limit shows the waiting message even if polling never ran", async () => {
  const instance = mount();
  const { submission } = await start(instance);
  await submission;
  await instance.advanceTo(constants.READING_TIMEOUT_MS + 1000);
  assert.equal(instance.render().error, "Waiting");
  assert.equal(instance.timers.size, 0);
  await instance.deliverAnswer();
  assert.equal(instance.render().reading.reading, interpretation);
  instance.unmount();
});

test("retry after the wait limit retrieves the existing ID if the socket was unavailable", async () => {
  const instance = mount({ live: false });
  const { submission } = await start(instance);
  await submission;
  await instance.advanceTo(constants.READING_TIMEOUT_MS);
  assert.equal(instance.render().error, "Waiting");
  instance.makeAnswerReady();
  instance.render().retry();
  await instance.advanceTo(constants.READING_TIMEOUT_MS);
  assert.deepEqual(instance.checks, [reading.id, reading.id]);
  assert.equal(instance.render().reading.reading, interpretation);
  assert.equal(instance.creations, 1);
  assert.equal(instance.timers.size, 0);
  instance.unmount();
});
