import { EventEmitter } from "../classes.js";
import { MAX_TIMEOUT } from "../constants/MAX_TIMEOUT.js";
import { getGlobal } from "../dependencies.js";
import type { ListenerTimer, Register, Unregister } from "../types";

const {
  setInterval,
  clearInterval,
  requestAnimationFrame,
  cancelAnimationFrame,
} = getGlobal();

/**
 * Calls `callback` at least every `duration` milliseconds. Returns a function that stops future calls of `callback`.
 * If the `duration` is `0`, it uses `requestAnimationFrame` if available.
 *
 * @param duration Minimum duration of each interval in milliseconds.
 * @param callback Called at the end of each interval.
 * @returns Function that cancels the interval.
 */
export function interval(duration: number, callback: ListenerTimer): Unregister;
/**
 * Returns a function that registers a `callback` to be called at least every `duration` milliseconds.
 * If the `duration` is `0`, it uses `requestAnimationFrame` if available.
 * The interval is set during this call.
 *
 * @param duration Minimum duration of each interval in milliseconds.
 * @returns Function that registers a callback to call at each elapsed interval, and returns a function that unregisters it, and does nothing when called again. If the latter function unregisters the last callback, it clears the interval. When registering a callback on a cleared interval, throws an `Error` exception.
 */
export function interval(duration: number): Register<ListenerTimer, undefined>;
export function interval(
  duration: number,
  callback?: ListenerTimer,
): Unregister | Register<ListenerTimer, undefined> {
  if (callback === undefined) {
    const emitter = new EventEmitter<{ elapse: undefined }>();
    const clear = interval(duration, () => {
      emitter.dispatchEvent("elapse", undefined);
    });
    let cleared = false;
    return (callback) => {
      if (cleared) {
        throw new Error("Cannot register a callback to a cleared interval.");
      }
      emitter.addEventListener("elapse", callback);
      let registered = true;
      return () => {
        if (!registered) {
          return;
        }
        registered = false;
        emitter.removeEventListener("elapse", callback);
        if (!emitter.hasListeners("elapse")) {
          cleared = true;
          clear();
        }
      };
    };
  }
  if (!duration && requestAnimationFrame && cancelAnimationFrame) {
    let timer: ReturnType<typeof requestAnimationFrame> | undefined;
    const update = () => {
      if (timer === undefined) {
        return;
      }
      callback();
      timer = requestAnimationFrame(update);
    };
    timer = requestAnimationFrame(update);
    return () => {
      if (timer === undefined) {
        return;
      }
      cancelAnimationFrame(timer);
      timer = undefined;
    };
  }
  let timer: ReturnType<typeof setInterval> | undefined = setInterval(
    callback,
    duration > MAX_TIMEOUT ? MAX_TIMEOUT : duration,
  );
  return () => {
    if (timer === undefined) {
      return;
    }
    clearInterval(timer);
    timer = undefined;
  };
}
