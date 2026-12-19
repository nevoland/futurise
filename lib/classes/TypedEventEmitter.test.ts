import { expect, test } from "vitest";

import { TypedEventEmitter } from "./TypedEventEmitter.js";

type EventType = { type: "A"; value: boolean } | { type: "B"; value: number };

test("registers listeners", () => {
  const emitter = new TypedEventEmitter<EventType>();

  let RESULT: boolean | number = false;

  emitter.addEventListener("A", (event) => {
    RESULT = event.value;
  });
  emitter.dispatchEvent({ type: "A", value: true });
  expect(RESULT).toBe(true);

  emitter.addEventListener("B", (event) => {
    RESULT = event.value;
  });
  emitter.dispatchEvent({ type: "B", value: 4 });
  expect(RESULT).toBe(4);
});

test("unregisters listeners", () => {
  const emitter = new TypedEventEmitter<EventType>();

  let RESULT = false;
  const listener = (event: Extract<EventType, { type: "A" }>) => {
    RESULT = event.value;
  };

  emitter.addEventListener("A", listener);
  emitter.removeEventListener("A", listener);
  emitter.dispatchEvent({ type: "A", value: true });

  expect(RESULT).toBe(false);
});

test("checks listeners by event type", () => {
  const emitter = new TypedEventEmitter<EventType>();

  const listener = (_event: Extract<EventType, { type: "A" }>) => {};

  expect(emitter.hasListeners("A")).toBe(false);
  emitter.addEventListener("A", listener);
  expect(emitter.hasListeners("A")).toBe(true);
  emitter.removeEventListener("A", listener);
  expect(emitter.hasListeners("A")).toBe(false);
});

test("calls the remaining listeners when a listener removes itself during a dispatch", () => {
  const emitter = new TypedEventEmitter<EventType>();
  const callList: string[] = [];

  const first = (event: Extract<EventType, { type: "A" }>) => {
    callList.push(`first ${event.value}`);
    emitter.removeEventListener("A", first);
  };
  emitter.addEventListener("A", first);
  emitter.addEventListener("A", (event) =>
    callList.push(`second ${event.value}`),
  );

  emitter.dispatchEvent({ type: "A", value: true });
  emitter.dispatchEvent({ type: "A", value: false });

  expect(callList).toEqual(["first true", "second true", "second false"]);
});

test("skips listeners removed during a dispatch", () => {
  const emitter = new TypedEventEmitter<EventType>();
  const callList: string[] = [];

  const second = (event: Extract<EventType, { type: "A" }>) =>
    callList.push(`second ${event.value}`);
  emitter.addEventListener("A", (event) => {
    callList.push(`first ${event.value}`);
    emitter.removeEventListener("A", second);
  });
  emitter.addEventListener("A", second);
  emitter.addEventListener("A", (event) =>
    callList.push(`third ${event.value}`),
  );

  emitter.dispatchEvent({ type: "A", value: true });

  expect(callList).toEqual(["first true", "third true"]);
});

test("calls listeners added during a dispatch from the next dispatch on", () => {
  const emitter = new TypedEventEmitter<EventType>();
  const callList: string[] = [];

  const added = (event: Extract<EventType, { type: "A" }>) =>
    callList.push(`added ${event.value}`);
  emitter.addEventListener("A", (event) => {
    callList.push(`first ${event.value}`);
    if (event.value) {
      emitter.addEventListener("A", added);
    }
  });

  emitter.dispatchEvent({ type: "A", value: true });
  emitter.dispatchEvent({ type: "A", value: false });

  expect(callList).toEqual(["first true", "first false", "added false"]);
});

test("calls the remaining listeners when listeners throw, then throws the first error", () => {
  const emitter = new TypedEventEmitter<EventType>();
  const callList: string[] = [];

  emitter.addEventListener("A", () => {
    throw new Error("first");
  });
  emitter.addEventListener("A", (event) => {
    callList.push(`second ${event.value}`);
    throw new Error("second");
  });
  emitter.addEventListener("A", (event) =>
    callList.push(`third ${event.value}`),
  );

  expect(() => emitter.dispatchEvent({ type: "A", value: true })).toThrowError(
    "first",
  );
  expect(callList).toEqual(["second true", "third true"]);
});

test("checks listeners during a dispatch", () => {
  const emitter = new TypedEventEmitter<EventType>();
  const hasListenersList: boolean[] = [];

  const listener = () => {
    emitter.removeEventListener("A", listener);
    hasListenersList.push(emitter.hasListeners("A"));
  };
  emitter.addEventListener("A", listener);

  emitter.dispatchEvent({ type: "A", value: true });

  expect(hasListenersList).toEqual([false]);
  expect(emitter.hasListeners("A")).toBe(false);
});

test("calls listeners of nested dispatches", () => {
  const emitter = new TypedEventEmitter<EventType>();
  const callList: string[] = [];

  const first = (event: Extract<EventType, { type: "A" }>) => {
    callList.push(`first ${event.value}`);
    emitter.removeEventListener("A", first);
    emitter.dispatchEvent({ type: "A", value: false });
  };
  emitter.addEventListener("A", first);
  emitter.addEventListener("A", (event) =>
    callList.push(`second ${event.value}`),
  );

  emitter.dispatchEvent({ type: "A", value: true });
  emitter.dispatchEvent({ type: "A", value: true });

  expect(callList).toEqual([
    "first true",
    "second false",
    "second true",
    "second true",
  ]);
});
