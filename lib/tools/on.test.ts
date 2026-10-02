import { expect, expectTypeOf, test } from "vitest";

import { EventEmitter, TypedEventEmitter } from "../classes.js";

import { on } from "./on.js";

const EVENT_EMITTER = new EventEmitter<{
  A: boolean;
  B: number;
}>();

test("registers listeners", () => {
  let RESULT: boolean | number = false;
  on(EVENT_EMITTER, "A", (event) => {
    RESULT = event;
  });
  EVENT_EMITTER.dispatchEvent("A", true);
  expect(RESULT).toBe(true);

  const register = on(EVENT_EMITTER, "B");
  register((event) => {
    RESULT = event;
  });
  EVENT_EMITTER.dispatchEvent("B", 4);
  expect(RESULT).toBe(4);
});

test("unregisters listeners", () => {
  let RESULT = false;
  const listener = (event: boolean) => {
    RESULT = event;
  };
  on(EVENT_EMITTER, "A", listener)();
  EVENT_EMITTER.dispatchEvent("A", true);
  expect(RESULT).toBe(false);
});

test("registers listeners on typed event emitters", () => {
  const typedEventEmitter = new TypedEventEmitter<
    { type: "A"; value: boolean } | { type: "B"; value: number }
  >();

  let RESULT: boolean | number = false;

  on(typedEventEmitter, "A", (event) => {
    RESULT = event.value;
  });
  typedEventEmitter.dispatchEvent({ type: "A", value: true });
  expect(RESULT).toBe(true);

  const register = on(typedEventEmitter, "B");
  register((event) => {
    RESULT = event.value;
  });
  typedEventEmitter.dispatchEvent({ type: "B", value: 4 });
  expect(RESULT).toBe(4);
});

test("registers listeners on iterables of targets", () => {
  const eventEmitter = new EventEmitter<{ A: boolean }>();
  const otherEventEmitter = new EventEmitter<{ A: boolean }>();
  const RESULT: boolean[] = [];
  const listener = (event: boolean) => {
    RESULT.push(event);
  };

  const off = on([eventEmitter, otherEventEmitter], "A", listener);
  eventEmitter.dispatchEvent("A", true);
  otherEventEmitter.dispatchEvent("A", false);
  expect(RESULT).toEqual([true, false]);

  off();
  eventEmitter.dispatchEvent("A", true);
  otherEventEmitter.dispatchEvent("A", false);
  expect(RESULT).toEqual([true, false]);

  const register = on(new Set([eventEmitter, otherEventEmitter]), "A");
  register(listener);
  eventEmitter.dispatchEvent("A", true);
  otherEventEmitter.dispatchEvent("A", true);
  expect(RESULT).toEqual([true, false, true, true]);
});

test("reads iterables of targets once upon registration", () => {
  const target = new EventTarget();
  const otherTarget = new EventTarget();
  function* targets() {
    yield target;
    yield otherTarget;
  }
  let COUNT = 0;

  const off = on(targets(), "test", () => {
    COUNT += 1;
  });
  target.dispatchEvent(new Event("test"));
  otherTarget.dispatchEvent(new Event("test"));
  expect(COUNT).toBe(2);

  off();
  target.dispatchEvent(new Event("test"));
  otherTarget.dispatchEvent(new Event("test"));
  expect(COUNT).toBe(2);
});

test("considers iterable event targets as targets", () => {
  const item = new EventTarget();
  class IterableTarget extends EventTarget {
    *[Symbol.iterator]() {
      yield item;
    }
  }
  const target = new IterableTarget();
  let COUNT = 0;

  on(target, "test", () => {
    COUNT += 1;
  });
  item.dispatchEvent(new Event("test"));
  expect(COUNT).toBe(0);
  target.dispatchEvent(new Event("test"));
  expect(COUNT).toBe(1);
});

test("infers event types", () => {
  // Only type checked, as there is no DOM to run it against
  function check(
    button: HTMLButtonElement,
    circle: SVGCircleElement,
    element: Element,
    form: HTMLFormElement,
    mediaQueryList: MediaQueryList,
    webSocket: WebSocket,
    document: Document,
    window: Window,
  ) {
    on(button, "click", (event) => {
      expectTypeOf(event).toEqualTypeOf<HTMLElementEventMap["click"]>();
    });
    on([button, document], "pointerdown", (event) => {
      expectTypeOf(event).toEqualTypeOf<PointerEvent>();
    });
    on(new Set([document, window]), "keydown", (event) => {
      expectTypeOf(event).toEqualTypeOf<KeyboardEvent>();
    });
    on(circle, "click", (event) => {
      expectTypeOf(event).toEqualTypeOf<SVGElementEventMap["click"]>();
    });
    on(element, "fullscreenchange", (event) => {
      expectTypeOf(event).toEqualTypeOf<Event>();
    });
    on(form, "submit", (event) => {
      expectTypeOf(event).toEqualTypeOf<SubmitEvent>();
    });
    on(mediaQueryList, "change", (event) => {
      expectTypeOf(event).toEqualTypeOf<MediaQueryListEvent>();
    });
    on(webSocket, "message", (event) => {
      expectTypeOf(event).toEqualTypeOf<Event>();
    });
    on(button, "custom", (event: CustomEvent<number>) => {
      expectTypeOf(event.detail).toEqualTypeOf<number>();
    });
    on<CustomEvent<number>>([button, document], "custom", (event) => {
      expectTypeOf(event.detail).toEqualTypeOf<number>();
    });
    on(EVENT_EMITTER, "A", (event) => {
      expectTypeOf(event).toEqualTypeOf<boolean>();
    });
    // @ts-expect-error Event emitters do not support options
    on(EVENT_EMITTER, "A", () => {}, { once: true });
    on(
      [button, window],
      "focus",
    )((event) => {
      expectTypeOf(event).toEqualTypeOf<FocusEvent>();
    });
  }
  expect(check).toBeTypeOf("function");
});
