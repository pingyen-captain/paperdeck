"use client";

import React, { type ReactNode } from "react";
import { useEditor, type Path } from "./EditorContext";

/**
 * Wraps array rendering with editor-mode CRUD affordances.
 *
 * - Per item: hover shows ↑ ↓ × buttons on the right
 * - At the bottom: an "+ Add" button to append a new item
 *
 * In view mode it renders children with zero overhead.
 */
export function EditableList<T>({
  arrayPath,
  items,
  makeNew,
  renderItem,
  addLabel = "+ Add",
  direction = "vertical",
  minItems = 1,
}: {
  arrayPath: Path;
  items: T[];
  makeNew: () => unknown;
  renderItem: (item: T, idx: number) => ReactNode;
  addLabel?: string;
  direction?: "vertical" | "horizontal";
  minItems?: number;
}) {
  const { editable, insertAt, removeAt, moveItem } = useEditor();

  if (!editable) {
    return (
      <>
        {items.map((it, i) => (
          <React.Fragment key={i}>{renderItem(it, i)}</React.Fragment>
        ))}
      </>
    );
  }

  return (
    <>
      {items.map((it, i) => (
        <div
          key={i}
          className="paperdeck-list-item"
          style={{ position: "relative" }}
        >
          {renderItem(it, i)}
          <span
            className="paperdeck-list-controls"
            contentEditable={false}
            style={
              direction === "vertical"
                ? { right: -42, top: 0, flexDirection: "column" }
                : { top: -28, left: "50%", transform: "translateX(-50%)" }
            }
          >
            <button
              type="button"
              title="向上移"
              onClick={() => moveItem(arrayPath, i, i - 1)}
              disabled={i === 0}
              className="paperdeck-mini-btn"
            >
              ↑
            </button>
            <button
              type="button"
              title="向下移"
              onClick={() => moveItem(arrayPath, i, i + 1)}
              disabled={i === items.length - 1}
              className="paperdeck-mini-btn"
            >
              ↓
            </button>
            {items.length > minItems && (
              <button
                type="button"
                title="刪除"
                onClick={() => {
                  if (confirm("確定刪除這一項?")) removeAt(arrayPath, i);
                }}
                className="paperdeck-mini-btn paperdeck-mini-btn-danger"
              >
                ×
              </button>
            )}
          </span>
        </div>
      ))}
      <button
        type="button"
        className="paperdeck-list-add"
        onClick={() => insertAt(arrayPath, items.length, makeNew())}
      >
        {addLabel}
      </button>
    </>
  );
}
