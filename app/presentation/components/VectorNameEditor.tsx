"use client";

import { useState, type KeyboardEvent } from "react";
import { UI_COPY } from "../../domain/constants/uiCopy";
import { INLINE_NUMBER_EDITOR_KEYS } from "../constants/inlineNumberEditorConstants";
import { VECTOR_NAME_PATTERN } from "../constants/vectorExplorerConstants";

interface VectorNameEditorProps {
  readonly suffix?: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
}

/** Displays a vector name and turns it into an input on one click. */
export function VectorNameEditor(props: VectorNameEditorProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(props.value);
  const [error, setError] = useState("");
  if (!isEditing) return renderValue(props, startEditing);
  return renderInput(props, draft, setDraft, commit, cancel, error);

  function startEditing() { setDraft(props.value); setError(""); setIsEditing(true); }
  function cancel() { setDraft(props.value); setError(""); setIsEditing(false); }
  function commit() {
    const value = draft.trim();
    if (!VECTOR_NAME_PATTERN.test(value)) return setError(UI_COPY.vectorNameError);
    props.onChange(value);
    setError("");
    setIsEditing(false);
  }
}

function renderValue(props: VectorNameEditorProps, startEditing: () => void) {
  return <button aria-label={`${UI_COPY.vectorName}: ${props.value}`} className="vector-name-value" title={UI_COPY.vectorName} type="button" onClick={startEditing}>{props.value || "?"}{props.suffix}</button>;
}

function renderInput(props: VectorNameEditorProps, draft: string, setDraft: (value: string) => void, commit: () => void, cancel: () => void, error: string) {
  return <span className="vector-name-editor"><input autoFocus aria-label={UI_COPY.vectorName} aria-invalid={Boolean(error)} spellCheck="false" value={draft} onChange={(event) => setDraft(event.target.value)} onBlur={commit} onKeyDown={(event) => handleKey(event, commit, cancel)} />{props.suffix && <span>{props.suffix}</span>}{error && <small role="alert">{error}</small>}</span>;
}

function handleKey(event: KeyboardEvent<HTMLInputElement>, commit: () => void, cancel: () => void): void {
  if (event.key === INLINE_NUMBER_EDITOR_KEYS.confirm) commit();
  if (event.key !== INLINE_NUMBER_EDITOR_KEYS.cancel) return;
  event.preventDefault();
  cancel();
}

