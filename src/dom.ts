export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
// cell の on は pointer 系イベントの型を持たないので、ここで補う
export const pointer = (f: (e: PointerEvent) => void) => f as unknown as (e: CustomEvent) => void;
