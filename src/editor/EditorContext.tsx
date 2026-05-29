"use client";

import { createContext, useContext } from "react";

export type Path = (string | number)[];

type EditorCtx = {
  editable: boolean;
  /** Set a value at a nested path (string, boolean, number, object, etc.) */
  update: (path: Path, value: unknown) => void;
  /** Insert a value at array[idx] inside the deck (e.g. splice in a bullet/page) */
  insertAt: (arrayPath: Path, idx: number, value: unknown) => void;
  /** Remove array[idx] from a nested array */
  removeAt: (arrayPath: Path, idx: number) => void;
  /** Move array[from] to array[to] inside a nested array */
  moveItem: (arrayPath: Path, from: number, to: number) => void;
  /** Replace whole deck (used by side panels, layout switches, etc.) */
  replaceDeck: (next: unknown) => void;
};

export const EditorContext = createContext<EditorCtx>({
  editable: false,
  update: () => {},
  insertAt: () => {},
  removeAt: () => {},
  moveItem: () => {},
  replaceDeck: () => {},
});

export function useEditor() {
  return useContext(EditorContext);
}

// ─── pure tree-walk helpers ──────────────────────────────────────────────

export function setAtPath<T>(obj: T, path: Path, value: unknown): T {
  if (path.length === 0) return value as T;
  const [head, ...rest] = path;

  // Materialize intermediate containers when the path runs through
  // null/undefined (e.g. `design.typeScale` doesn't exist yet).
  if (obj == null) {
    const useArray = typeof head === "number";
    const empty: unknown = useArray ? [] : {};
    return setAtPath(empty as T, path, value);
  }

  if (Array.isArray(obj)) {
    const idx = typeof head === "number" ? head : Number(head);
    const next = [...obj];
    while (next.length <= idx) next.push(undefined);
    next[idx] = setAtPath(next[idx], rest, value);
    return next as unknown as T;
  }

  if (typeof obj === "object") {
    const key = String(head);
    return {
      ...(obj as Record<string, unknown>),
      [key]: setAtPath(
        (obj as Record<string, unknown>)[key],
        rest,
        value,
      ),
    } as T;
  }

  return obj;
}

export function getAtPath(obj: unknown, path: Path): unknown {
  let cur: unknown = obj;
  for (const seg of path) {
    if (cur == null) return undefined;
    if (Array.isArray(cur)) {
      cur = cur[typeof seg === "number" ? seg : Number(seg)];
    } else if (typeof cur === "object") {
      cur = (cur as Record<string, unknown>)[String(seg)];
    } else {
      return undefined;
    }
  }
  return cur;
}

export function spliceAtPath<T>(
  obj: T,
  arrayPath: Path,
  start: number,
  deleteCount: number,
  ...items: unknown[]
): T {
  const arr = getAtPath(obj, arrayPath);
  if (!Array.isArray(arr)) return obj;
  const next = [...arr];
  next.splice(start, deleteCount, ...items);
  return setAtPath(obj, arrayPath, next);
}
