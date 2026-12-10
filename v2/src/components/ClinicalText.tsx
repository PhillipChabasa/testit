import type { ReactNode } from "react";
import { questionBlocks } from "../domain/paragraphs";
import type { Annotation } from "../domain/types";
function marked(text: string, start: number, end: number, annotations: Annotation[], onOpen: (a: Annotation) => void): ReactNode[] {
  const output: ReactNode[] = []; let cursor = start;
  for (const annotation of [...annotations].sort((a,b)=>a.start-b.start)) {
    const from = Math.max(start, annotation.start), to = Math.min(end, annotation.end);
    if (from >= to || from < cursor) continue;
    output.push(text.slice(cursor, from), <mark key={`${annotation.id}-${from}`} className={`highlight-${annotation.color} ${annotation.note ? "has-note" : ""}`} role="button" tabIndex={0} title={annotation.note ? "View or edit note" : "Edit highlight"} aria-label={`${text.slice(from,to)}. ${annotation.note ? "Has a note; activate to edit" : "Activate to edit highlight"}`} onClick={() => onOpen(annotation)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(annotation); } }}>{text.slice(from,to)}</mark>);
    cursor = to;
  }
  output.push(text.slice(cursor,end)); return output;
}
export function ClinicalText({text, annotations, onOpen}: {text:string; annotations:Annotation[]; onOpen:(a:Annotation)=>void}) {
  const blocks=questionBlocks(text);
  return <>{blocks.map((b) => <span data-text-start={b.start} className={blocks.length > 1 ? (b.lead ? "stem-paragraph stem-lead-in" : "stem-paragraph") : undefined} key={b.start}>{marked(text,b.start,b.end,annotations,onOpen)}</span>)}</>;
}
