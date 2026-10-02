import type { EventEmitter } from "../classes/EventEmitter";
import type { TypedEventEmitter } from "../classes/TypedEventEmitter";

/**
 * Target on which listeners can be registered with the `on` and `once` tools.
 */
export type ListenerTarget =
  | EventTarget
  | EventEmitter<any>
  | TypedEventEmitter<any>;
