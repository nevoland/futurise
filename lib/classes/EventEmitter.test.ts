import { expect, test } from "vitest";

import { EventEmitter } from "./EventEmitter.js";

type EventTypeMap = { A: string; B: number };

test("registers listeners", () => {
  const emitter = new EventEmitter<EventTypeMap>();

  let RESULT: string | number = "";

  emitter.addEventListener("A", (event) => {
    RESULT = event;
  });
  emitter.dispatchEvent("A", "value");
  expect(RESULT).toBe("value");

  emitter.addEventListener("B", (event) => {
    RESULT = event;
  });
  emitter.dispatchEvent("B", 4);
  expect(RESULT).toBe(4);
});

test("unregisters listeners", () => {
  const emitter = new EventEmitter<EventTypeMap>();

  let RESULT = "";
  const listener = (event: string) => {
    RESULT = event;
  };

  emitter.addEventListener("A", listener);
  emitter.removeEventListener("A", listener);
  emitter.dispatchEvent("A", "value");

  expect(RESULT).toBe("");
});

test("checks listeners by event type", () => {
  const emitter = new EventEmitter<EventTypeMap>();

  const listener = (_event: string) => {};

  expect(emitter.hasListeners("A")).toBe(false);
  emitter.addEventListener("A", listener);
  expect(emitter.hasListeners("A")).toBe(true);
  emitter.removeEventListener("A", listener);
  expect(emitter.hasListeners("A")).toBe(false);
});

test("calls the remaining listeners when a listener removes itself during a dispatch", () => {
  const emitter = new EventEmitter<EventTypeMap>();
  const callList: string[] = [];

  const first = (event: string) => {
    callList.push(`first ${event}`);
    emitter.removeEventListener("A", first);
  };
  emitter.addEventListener("A", first);
  emitter.addEventListener("A", (event) => callList.push(`second ${event}`));

  emitter.dispatchEvent("A", "1");
  emitter.dispatchEvent("A", "2");

  expect(callList).toEqual(["first 1", "second 1", "second 2"]);
});

test("skips listeners removed during a dispatch", () => {
  const emitter = new EventEmitter<EventTypeMap>();
  const callList: string[] = [];

  const second = (event: string) => callList.push(`second ${event}`);
  emitter.addEventListener("A", (event) => {
    callList.push(`first ${event}`);
    emitter.removeEventListener("A", second);
  });
  emitter.addEventListener("A", second);
  emitter.addEventListener("A", (event) => callList.push(`third ${event}`));

  emitter.dispatchEvent("A", "1");

  expect(callList).toEqual(["first 1", "third 1"]);
});

test("calls listeners added during a dispatch from the next dispatch on", () => {
  const emitter = new EventEmitter<EventTypeMap>();
  const callList: string[] = [];

  const added = (event: string) => callList.push(`added ${event}`);
  emitter.addEventListener("A", (event) => {
    callList.push(`first ${event}`);
    if (event === "1") {
      emitter.addEventListener("A", added);
    }
  });

  emitter.dispatchEvent("A", "1");
  emitter.dispatchEvent("A", "2");

  expect(callList).toEqual(["first 1", "first 2", "added 2"]);
});

test("calls the remaining listeners when listeners throw, then throws the first error", () => {
  const emitter = new EventEmitter<EventTypeMap>();
  const callList: string[] = [];

  emitter.addEventListener("A", () => {
    throw new Error("first");
  });
  emitter.addEventListener("A", (event) => {
    callList.push(`second ${event}`);
    throw new Error("second");
  });
  emitter.addEventListener("A", (event) => callList.push(`third ${event}`));

  expect(() => emitter.dispatchEvent("A", "1")).toThrowError("first");
  expect(callList).toEqual(["second 1", "third 1"]);
});

test("checks listeners during a dispatch", () => {
  const emitter = new EventEmitter<EventTypeMap>();
  const hasListenersList: boolean[] = [];

  const listener = () => {
    emitter.removeEventListener("A", listener);
    hasListenersList.push(emitter.hasListeners("A"));
  };
  emitter.addEventListener("A", listener);

  emitter.dispatchEvent("A", "1");

  expect(hasListenersList).toEqual([false]);
  expect(emitter.hasListeners("A")).toBe(false);
});

test("calls listeners of nested dispatches", () => {
  const emitter = new EventEmitter<EventTypeMap>();
  const callList: string[] = [];

  const first = (event: string) => {
    callList.push(`first ${event}`);
    emitter.removeEventListener("A", first);
    emitter.dispatchEvent("A", "inner");
  };
  emitter.addEventListener("A", first);
  emitter.addEventListener("A", (event) => callList.push(`second ${event}`));

  emitter.dispatchEvent("A", "outer");
  emitter.dispatchEvent("A", "next");

  expect(callList).toEqual([
    "first outer",
    "second inner",
    "second outer",
    "second next",
  ]);
});
