import { dynamicFiles } from "./dynamic-files";
import { formControls } from "./form-controls";
import { formsDom } from "./forms-dom";
import { interactions } from "./interactions";
import { GROUPS, type PlaygroundElement } from "./types";

export const ELEMENTS: PlaygroundElement[] = [...formControls, ...formsDom, ...interactions, ...dynamicFiles];
export const BY_SLUG: Record<string, PlaygroundElement> = Object.fromEntries(ELEMENTS.map((e) => [e.slug, e]));
export const BY_GROUP = GROUPS.map((g) => ({ group: g, items: ELEMENTS.filter((e) => e.group === g) }));
export { GROUPS, SNIPPET_TABS } from "./types";
export type { PlaygroundElement, Snippets } from "./types";
