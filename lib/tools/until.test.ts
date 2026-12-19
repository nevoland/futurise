import { expect, test } from "vitest";

import { EventEmitter } from "../classes.js";
import { on } from "./on.js";
import { until } from "./until.js";

test("resolves with the first event the sentinel accepts", async () => {
  const emitter = new EventEmitter<{ A: number }>();
  const result = until<number>(
    on(emitter, "A"),
    undefined,
    (event) => event > 1,
  );

  emitter.dispatchEvent("A", 1);
  emitter.dispatchEvent("A", 2);

  await expect(result).resolves.toBe(2);
  expect(emitter.hasListeners("A")).toBe(false);
});

test("removes its abort listener once resolved", async () => {
  const controller = new AbortController();
  let unregisterCount = 0;
  let emit = (_event: number) => {};
  const register = (listener: (event: number) => void) => {
    emit = listener;
    return () => {
      unregisterCount++;
    };
  };
  const result = until<number>(register, controller.signal);

  emit(1);
  await expect(result).resolves.toBe(1);
  controller.abort();

  expect(unregisterCount).toBe(1);
});

test("rejects and unregisters when the signal aborts", async () => {
  const controller = new AbortController();
  let unregisterCount = 0;
  const register = () => () => {
    unregisterCount++;
  };
  const result = until(register, controller.signal);

  controller.abort("reason");

  await expect(result).rejects.toBe("reason");
  expect(unregisterCount).toBe(1);
});

test("rejects and unregisters when the signal is already aborted", async () => {
  let unregisterCount = 0;
  const register = () => () => {
    unregisterCount++;
  };

  await expect(until(register, AbortSignal.abort("reason"))).rejects.toBe(
    "reason",
  );
  expect(unregisterCount).toBe(1);
});
