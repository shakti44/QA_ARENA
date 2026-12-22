"use client";
import { useSyncExternalStore, type ComponentType } from "react";
import { Buttons, Checkboxes, DatePicker, Dropdowns, ListBox, RadioButtons, Slider, TextInputs } from "./widgets/form-controls";
import { Form, Iframes, ShadowDom, WebTable, Windows } from "./widgets/forms-dom";
import { Alerts, DragDrop, DynamicIds, FileDownload, FileUpload, Hover, InfiniteScroll, Keyboard, Links, Notifications, Waits } from "./widgets/interactions";

const WIDGETS: Record<string, ComponentType> = {
  "text-inputs": TextInputs, buttons: Buttons, checkboxes: Checkboxes, "radio-buttons": RadioButtons, dropdowns: Dropdowns,
  "list-box": ListBox, slider: Slider, "date-picker": DatePicker, form: Form, "web-table": WebTable, iframes: Iframes,
  "shadow-dom": ShadowDom, windows: Windows, alerts: Alerts, "drag-drop": DragDrop, hover: Hover, keyboard: Keyboard,
  notifications: Notifications, waits: Waits, "infinite-scroll": InfiniteScroll, "dynamic-ids": DynamicIds,
  "file-upload": FileUpload, "file-download": FileDownload, links: Links,
};

const noop = () => () => {};

/** Renders the practice widget only in the browser, after hydration, so a test can't click before the page is live. */
export function PlaygroundWidget({ slug }: { slug: string }) {
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const Widget = WIDGETS[slug];
  if (!Widget) return null;
  if (!mounted) return <div className="h-64 animate-pulse rounded-xl bg-bg-1" aria-hidden />;
  return <div id="playground" data-ready="true"><Widget /></div>;
}

export const WIDGET_SLUGS = Object.keys(WIDGETS);
