/**
 * Registry of event targets with their event map, used to infer the event types of the targets provided to the `on` and `once` tools.
 * Each entry is a tuple of a target type and its event map. The order of the entries does not matter: when a target matches several entries, their event maps are intersected, which yields the most specific event map since event maps extend each other along the target hierarchy.
 * Can be extended using module augmentation.
 */
export interface TargetEventMaps {
  element: [Element, ElementEventMap];
  htmlElement: [HTMLElement, HTMLElementEventMap];
  svgElement: [SVGElement, SVGElementEventMap];
  document: [Document, DocumentEventMap];
  window: [Window, WindowEventMap];
  mediaQueryList: [MediaQueryList, MediaQueryListEventMap];
  mediaRecorder: [MediaRecorder, MediaRecorderEventMap];
  worker: [Worker, WorkerEventMap];
}
