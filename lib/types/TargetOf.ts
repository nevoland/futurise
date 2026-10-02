import type { ListenerTarget } from "./ListenerTarget";

/**
 * Returns the target type of `T` if `T` is a target, or the type of the targets it contains if `T` is an iterable of targets.
 * Targets that are themselves iterable, such as `HTMLFormElement`, are considered as targets.
 */
export type TargetOf<T> = T extends ListenerTarget
  ? T
  : T extends Iterable<infer U>
    ? U
    : never;
