"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import type { Result } from "../../shared/Result";
import { INLINE_NUMBER_EDITOR_KEYS } from "../constants/inlineNumberEditorConstants";

interface InlineNumberEditorProps {
  readonly ariaLabel: string;
  readonly className: string;
  readonly displayValue: string;
  readonly invalidError: string;
  readonly isDisabled?: boolean;
  readonly max?: number;
  readonly min?: number;
  readonly step?: number;
  readonly title: string;
  readonly value: number;
  readonly onCommit: (value: number) => Result<void>;
}

/** Displays a number and switches to an inline input on click. */
export function InlineNumberEditor(props: InlineNumberEditorProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(String(props.value));
  const [error, setError] = useState("");
  const isCancelled = useRef(false);
  if (!isEditing) return renderValue(props, startEditing);
  return renderInput(props, draft, setDraft, commit, cancel, error);

  function startEditing() { if (props.isDisabled) return; isCancelled.current = false; setDraft(String(props.value)); setError(""); setIsEditing(true); }
  function cancel() { isCancelled.current = true; setError(""); setIsEditing(false); }
  function commit() {
    if (isCancelled.current) return;
    if (draft.trim() === "") return setError(props.invalidError);
    const result = props.onCommit(Number(draft));
    if (!result.isSuccess) return setError(result.error);
    setIsEditing(false);
  }
}

function renderValue(props: InlineNumberEditorProps, startEditing: () => void) {
  return <span className={`inline-number-editor ${props.className}`}><button aria-label={props.ariaLabel} className="inline-number-value" disabled={props.isDisabled} title={props.title} type="button" onClick={startEditing}>{props.displayValue}</button></span>;
}

function renderInput(props: InlineNumberEditorProps, draft: string, setDraft: (value: string) => void, commit: () => void, cancel: () => void, error: string) {
  return <span className={`inline-number-editor ${props.className}`}><input autoFocus aria-label={props.ariaLabel} disabled={props.isDisabled} max={props.max} min={props.min} step={props.step} type="number" value={draft} onChange={(event) => setDraft(event.target.value)} onBlur={commit} onKeyDown={(event) => handleKey(event, commit, cancel)} />{error && <small role="alert">{error}</small>}</span>;
}

function handleKey(event: KeyboardEvent<HTMLInputElement>, commit: () => void, cancel: () => void): void {
  if (event.key === INLINE_NUMBER_EDITOR_KEYS.confirm) commit();
  if (event.key !== INLINE_NUMBER_EDITOR_KEYS.cancel) return;
  event.preventDefault();
  cancel();
}
