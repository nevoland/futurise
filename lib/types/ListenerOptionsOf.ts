import type { EventEmitter } from "../classes/EventEmitter";
import type { TypedEventEmitter } from "../classes/TypedEventEmitter";

import type { ListenerOptions } from "./ListenerOptions";

/**
 * Returns `never` if all the targets in `T` are event emitters, which do not support listener options, and `ListenerOptions` otherwise.
 */
export type ListenerOptionsOf<T> = [T] extends [
  EventEmitter<any> | TypedEventEmitter<any>,
]
  ? never
  : ListenerOptions;
