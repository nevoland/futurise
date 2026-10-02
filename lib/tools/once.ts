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
 * Listens for `event` on `target`, calling `listener(event)` at the first occuring `event`. The `listener` is then unregistered upon the first occurence. The provided `options` are identical to those provided to `addEventListener`.
 * Returns a function that removes the `listener` from the `target` for the specified `event`.
 *
 * The `target` can also be an iterable of targets, which is a shortcut for `off(once(target1, …), once(target2, …), …)`: the `listener` is called at most once per target. Only the event names common to all targets can then be inferred. The iterable is read once, upon registration.
 *
 * @example
 * ```typescript
 * const off = once([buttonElement, otherButtonElement], "click", callback);
 * ```
 *
 * @param target The target on which to listen for the event, or an iterable of targets.
 * @param eventName The event name to listen for.
 * @param listener The listener callback.
 * @param options Options to pass to the listener.
 * @returns A function that removes the `listener`.
 */
function once<
  T extends ListenerTarget | Iterable<ListenerTarget>,
  K extends keyof EventMapOf<TargetOf<T>>,
>(
  target: T,
  eventName: K,
  listener: Listener<EventMapOf<TargetOf<T>>[K]>,
  options?: ListenerOptionsOf<TargetOf<T>>,
): Unregister;
function once<E>(
  target: EventTarget | Iterable<EventTarget>,
  eventName: string,
  listener: Listener<E>,
  options?: ListenerOptions,
): Unregister;
/**
 * Returns a function that registers a `listener` with optional `options` for a given `event` on the provided `target`. The `listener` is then unregistered upon the first occurence of the `event`.
 *
 * The `target` can also be an iterable of targets, which is read upon each registration. The `listener` is then called at most once per target.
 *
 * @example
 * ```typescript
 * const register = once(element, "click");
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
function once<
  T extends ListenerTarget | Iterable<ListenerTarget>,
  K extends keyof EventMapOf<TargetOf<T>>,
>(
  target: T,
  eventName: K,
): Register<
  Listener<EventMapOf<TargetOf<T>>[K]>,
  ListenerOptionsOf<TargetOf<T>>
>;
function once<E>(
  target: EventTarget | Iterable<EventTarget>,
  eventName: string,
): Register<Listener<E>, ListenerOptions>;
function once(
  target: any,
  eventName: string | number | symbol,
  listener?: Listener<any>,
  options?: any,
): Unregister | Register<Listener<any>, any> {
  if (listener === undefined) {
    return ((listener: any, options: any) =>
      once(target, eventName as any, listener, options)) as Register<
      Listener<any>,
      any
    >;
  }
  if (typeof target.addEventListener !== "function") {
    return off(
      ...Array.from(target, (item: any) =>
        once(item, eventName as any, listener, options),
      ),
    );
  }
  const listenOnce: Listener<any> = ((event: any) => {
    (listener as any)(event);
    unregister();
  }) as any;
  const unregister = () => {
    target.removeEventListener(eventName, listenOnce, options);
  };
  target.addEventListener(eventName, listenOnce, options);
  return unregister;
}

export { once };
