"use client";

import { useEffect, useRef } from "react";
import { useEditor } from "./EditorContext";

/**
 * Click-to-edit text wrapper.
 *
 * View mode: renders the value as plain text.
 * Edit mode: renders a contentEditable span that calls `update(path, newValue)`
 *            on blur if the text actually changed.
 *
 * We deliberately leave the DOM uncontrolled while focused so the browser
 * can manage cursor position. We sync `value` to `textContent` only when
 * not focused, which avoids the classic React-contentEditable cursor jump.
 */
export function EditableText({
  path,
  value,
  placeholder,
}: {
  path: (string | number)[];
  value: string;
  placeholder?: string;
}) {
  const { editable, update } = useEditor();
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (document.activeElement === el) return; // user editing — don't clobber
    if (el.textContent !== value) {
      el.textContent = value;
    }
  }, [value]);

  if (!editable) return <>{value}</>;

  return (
    <span
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      data-edit-path={path.join(".")}
      data-placeholder={placeholder}
      onBlur={(e) => {
        const next = e.currentTarget.textContent ?? "";
        if (next !== value) update(path, next);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
      style={{
        outline: "none",
        cursor: "text",
        borderRadius: 2,
        padding: "0 2px",
        margin: "0 -2px",
        transition: "background-color 0.12s",
      }}
      className="paperdeck-editable"
    />
  );
}
