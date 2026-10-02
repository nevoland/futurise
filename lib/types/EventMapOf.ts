import type { EventEmitter } from "../classes/EventEmitter";
import type { TypedEventEmitter } from "../classes/TypedEventEmitter";

import type { TargetEventMaps } from "./TargetEventMaps";
import type { UnionToIntersection } from "./UnionToIntersection";

type MatchingEventMaps<T> = {
  [N in keyof TargetEventMaps]: T extends TargetEventMaps[N][0]
    ? TargetEventMaps[N][1]
    : never;
}[keyof TargetEventMaps];

/**
 * Returns the event map of the target `T`, using the entries of `TargetEventMaps` for event targets.
 * If `T` is a union of targets, returns the union of their event maps, of which only the common event names can be used.
 * Returns `Record<string, Event>` for event targets that are not registered in `TargetEventMaps`.
 */
export type EventMapOf<T> =
  T extends EventEmitter<infer E>
    ? E
    : T extends TypedEventEmitter<infer E>
      ? { [K in E["type"]]: Extract<E, { type: K }> }
      : [MatchingEventMaps<T>] extends [never]
        ? Record<string, Event>
        : UnionToIntersection<MatchingEventMaps<T>>;
