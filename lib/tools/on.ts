import type {
  EventMapOf,
  Listener,
  ListenerOptions,
  ListenerOptionsOf,
  ListenerTarget,
  Register,
  TargetOf,
  Unregister,
} from "../types";

import { off } from "./off.js";

/**
 * Listens for `event` on `target`, calling `listener(event)` at each incoming `event`. The provided `options` are identical to those provided to `addEventListener`.
 * Returns a function that removes the `listener` from the `target` for the specified `event`.
 *
 * The `target` can also be an iterable of targets, which is a shortcut for `off(on(target1, …), on(target2, …), …)`. Only the event names common to all targets can then be inferred. The iterable is read once, upon registration.
 *
 * @example
 * ```typescript
 * const off = on([buttonElement, otherButtonElement], "click", callback);
 * ```
 *
 * @param target The target on which to listen for the event, or an iterable of targets.
 * @param eventName The event name to listen for.
 * @param listener The listener callback.
 * @param options Options to pass to the listener.
 * @returns A function that removes the `listener`.
 */
function on<
  T extends ListenerTarget | Iterable<ListenerTarget>,
  K extends keyof EventMapOf<TargetOf<T>>,
>(
  target: T,
  eventName: K,
  listener: Listener<EventMapOf<TargetOf<T>>[K]>,
  options?: ListenerOptionsOf<TargetOf<T>>,
): Unregister;
function on<E>(
  target: EventTarget | Iterable<EventTarget>,
  eventName: string,
  listener: Listener<E>,
  options?: ListenerOptions,
): Unregister;
/**
 * Returns a function that registers a `listener` with optional `options` for a given `event` on the provided `target`.
 *
 * The `target` can also be an iterable of targets, which is read upon each registration.
 *
 * @example
 * ```typescript
 * const register = on(element, "click");
 * // Start listening
 * const off = register(callback);
 * // Stop listening
 * off();
 * ```
 *
 * @param target The target on which to listen for the event, or an iterable of targets.
 * @param eventName The event name to listen for.
 * @returns Function that registers a `listener` with optional `options`.
 */
function on<
  T extends ListenerTarget | Iterable<ListenerTarget>,
  K extends keyof EventMapOf<TargetOf<T>>,
>(
  target: T,
  eventName: K,
): Register<
  Listener<EventMapOf<TargetOf<T>>[K]>,
  ListenerOptionsOf<TargetOf<T>>
>;
function on<E>(
  target: EventTarget | Iterable<EventTarget>,
  eventName: string | number | symbol,
): Register<Listener<E>, ListenerOptions>;
function on(
  target: any,
  eventName: string | number | symbol,
  listener?: Listener<any>,
  options?: any,
): Unregister | Register<Listener<any>, any> {
  if (listener === undefined) {
    return ((listener: any, options: any) =>
      on(target, eventName as any, listener, options)) as Register<
      Listener<any>,
      any
    >;
  }
  if (typeof target.addEventListener !== "function") {
    return off(
      ...Array.from(target, (item: any) =>
        on(item, eventName as any, listener, options),
      ),
    );
  }
  target.addEventListener(eventName, listener, options);
  return () => {
    target.removeEventListener(eventName, listener, options);
  };
}

export { on };
