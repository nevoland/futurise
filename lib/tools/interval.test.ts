import { expect, test } from "vitest";

import { interval } from "./interval.js";
import { sleep } from "./sleep.js";
import { until } from "./until.js";

const DURATION = 50;

test("calls a callback at each interval until cleared", async () => {
  let count = 0;
  let clear = () => {};
  // Waits for ticks rather than for a duration, since each tick is scheduled from when the previous one ran
  await new Promise<void>((resolve) => {
    clear = interval(DURATION, () => {
      count++;
      if (count === 2) {
        resolve();
      }
    });
  });
  clear();

  await sleep(DURATION * 2);

  expect(count).toBe(2);
});

test("registers callbacks that can be unregistered", async () => {
  let result = 0;
  const register = interval(DURATION);
  const unregisterFirst = register(() => (result |= 0b01));
  const unregisterSecond = register(() => (result |= 0b10));
  unregisterSecond();

  await until(register);
  unregisterFirst();

  expect(result).toBe(0b01);
});

test("throws when registering a callback on a cleared interval", () => {
  const register = interval(DURATION);
  register(() => {})();

  expect(() => register(() => {})).toThrowError(
    "Cannot register a callback to a cleared interval.",
  );
});

test("unregisters a callback only once", async () => {
  let result = 0;
  const register = interval(DURATION);
  const unregisterFirst = register(() => (result |= 0b001));
  const unregisterSecond = register(() => (result |= 0b010));
  const unregisterThird = register(() => (result |= 0b100));
  unregisterFirst();
  unregisterFirst();

  await until(register);
  unregisterSecond();
  unregisterThird();

  expect(result).toBe(0b110);
});

test("calls the remaining callbacks when a callback unregisters itself", async () => {
  const resultList: string[] = [];
  const register = interval(DURATION);
  const unregisterFirst = register(() => {
    resultList.push("first");
    unregisterFirst();
  });
  const unregisterSecond = register(() => resultList.push("second"));

  await until(register);
  await until(register);
  unregisterSecond();

  expect(resultList).toEqual(["first", "second", "second"]);
});
