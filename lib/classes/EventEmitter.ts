import type { EventMap, Listener } from "../types";

/**
 * Listeners of an event type, along with the state of its dispatches.
 */
type ListenerEntry<L> = {
  /**
   * Number of dispatches of the event type in progress, nested ones included.
   */
  dispatchDepth: number;
  /**
   * Number of empty slots in `listenerList`.
   */
  emptySlotCount: number;
  /**
   * Listeners in registration order. A listener removed during a dispatch leaves an empty slot, so that the dispatches in progress do not skip the listeners after it. Empty slots are removed once the last dispatch ends.
   */
  listenerList: (L | undefined)[];
};

/**
 * Emits events to a managed pool of listeners. Works conveniently with the `on` and `once` tools.
 */
export class EventEmitter<E extends EventMap> {
  /**
   * Listeners by event type.
   */
  #listenerEntryMap: {
    [K in keyof E]?: ListenerEntry<Listener<E[K]>>;
  };

  constructor() {
    this.#listenerEntryMap = {};
  }

  /**
   * Returns whether there are any listeners for a particular event type.
   *
   * @param type The event type to check for listeners.
   * @returns Whether there are any listeners for the event type.
   */
  hasListeners<K extends keyof E>(type: K): boolean {
    const entry = this.#listenerEntryMap[type];
    return (
      entry !== undefined && entry.listenerList.length > entry.emptySlotCount
    );
  }

  /**
   * Adds a listener for a particular event.
   *
   * @param type The event type to listen to.
   * @param listener The listener to call with the event.
   */
  addEventListener<K extends keyof E>(type: K, listener: Listener<E[K]>) {
    const entry = this.#listenerEntryMap[type];
    if (entry === undefined) {
      this.#listenerEntryMap[type] = {
        dispatchDepth: 0,
        emptySlotCount: 0,
        listenerList: [listener],
      };
      return;
    }
    entry.listenerList.push(listener);
  }

  /**
   * Removes a listener from a particular event.
   *
   * @param type The event type to stop listening.
   * @param listener The listener to remove.
   */
  removeEventListener<K extends keyof E>(type: K, listener: Listener<E[K]>) {
    const entry = this.#listenerEntryMap[type];
    if (entry === undefined) {
      return;
    }
    const index = entry.listenerList.indexOf(listener);
    if (index === -1) {
      return;
    }
    if (entry.dispatchDepth > 0) {
      entry.listenerList[index] = undefined;
      entry.emptySlotCount++;
      return;
    }
    entry.listenerList.splice(index, 1);
  }

  /**
   * Dispatches the provided event of a given `type` to the registered listeners, if any.
   * Listeners added during the dispatch are not called, and listeners removed during the dispatch are not called if they were not called yet.
   * When listeners throw, the remaining listeners are still called, and the first error is thrown once they all were.
   *
   * @param type The event type to dispatch.
   * @param event The event to dispatch.
   */
  dispatchEvent<K extends keyof E>(type: K, event: E[K]) {
    const entry = this.#listenerEntryMap[type];
    if (entry === undefined || entry.listenerList.length === 0) {
      return;
    }
    const { listenerList } = entry;
    const { length } = listenerList;
    let failed = false;
    let firstError: unknown;
    entry.dispatchDepth++;
    for (let i = 0; i < length; i++) {
      const listener = listenerList[i];
      if (listener === undefined) {
        continue;
      }
      try {
        listener(event);
      } catch (error) {
        if (!failed) {
          failed = true;
          firstError = error;
        }
      }
    }
    entry.dispatchDepth--;
    if (entry.dispatchDepth === 0 && entry.emptySlotCount > 0) {
      let writeIndex = 0;
      for (let readIndex = 0; readIndex < listenerList.length; readIndex++) {
        const listener = listenerList[readIndex];
        if (listener !== undefined) {
          listenerList[writeIndex++] = listener;
        }
      }
      while (listenerList.length > writeIndex) {
        listenerList.pop();
      }
      entry.emptySlotCount = 0;
    }
    if (failed) {
      throw firstError;
    }
  }
}
