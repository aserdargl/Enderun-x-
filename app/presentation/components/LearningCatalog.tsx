import { useState } from "react";
import { UI_COPY } from "../../domain/constants/uiCopy";
import type { LearningFoundation, LearningSubject } from "../models/LearningCatalogModels";

interface LearningCatalogProps {
  readonly subjects: readonly LearningSubject[];
  readonly selectedFoundationId: string;
  readonly onFoundationSelect: (foundationId: string) => void;
}

/** Renders a collapsed-by-default subject and foundation navigation hierarchy. */
export function LearningCatalog(props: LearningCatalogProps) {
  const [expandedSubjectId, setExpandedSubjectId] = useState<string | null>(null);
  const toggleSubject = (subjectId: string) => setExpandedSubjectId((current) => current === subjectId ? null : subjectId);
  return <nav className="learning-catalog" aria-label={UI_COPY.learningCatalogTitle}><h2>{UI_COPY.learningCatalogTitle}</h2><div className="subject-list">{props.subjects.map((subject) => renderSubject(props, subject, expandedSubjectId, toggleSubject))}</div></nav>;
}

function renderSubject(props: LearningCatalogProps, subject: LearningSubject, expandedSubjectId: string | null, onToggle: (subjectId: string) => void) {
  const isExpanded = subject.id === expandedSubjectId;
  return <section className="subject-group" key={subject.id}><button aria-expanded={isExpanded} className="subject-trigger" type="button" onClick={() => onToggle(subject.id)}><span>{subject.label}</span><i aria-hidden="true">{isExpanded ? "−" : "+"}</i></button><div className="foundation-list" hidden={!isExpanded}>{subject.foundations.map((foundation) => renderFoundation(props, foundation))}</div></section>;
}

function renderFoundation(props: LearningCatalogProps, foundation: LearningFoundation) {
  const isSelected = foundation.id === props.selectedFoundationId;
  const contentClass = foundation.simulations.length > 0 ? " has-content" : " is-empty";
  return <section className="foundation-group" key={foundation.id}><button className={`foundation-link${contentClass}${isSelected ? " is-selected" : ""}`} type="button" aria-pressed={isSelected} onClick={() => props.onFoundationSelect(foundation.id)}>{foundation.label}</button></section>;
}
