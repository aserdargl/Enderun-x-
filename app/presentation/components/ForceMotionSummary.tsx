import { UI_COPY } from "../../domain/constants/uiCopy";
import type { ForceMotionAnalysis } from "../../domain/entities/ForceMotionAnalysis";
import type { ForceMotionBody } from "../../domain/entities/ForceMotionBody";
import type { Vector2 } from "../../domain/entities/Vector2";
import { FORCE_MOTION_DECIMALS } from "../constants/forceMotionConstants";

interface ForceMotionSummaryProps {
  readonly analysis: ForceMotionAnalysis;
  readonly body: ForceMotionBody;
  readonly isRunning: boolean;
}

/** Summarizes the live vectors and translational body state. */
export function ForceMotionSummary(props: ForceMotionSummaryProps) {
  return <section className="force-motion-summary"><div><SummaryValue label={UI_COPY.appliedResultant} unit={UI_COPY.newtons} vector={props.analysis.appliedResultant} /><SummaryValue label={UI_COPY.frictionForce} unit={UI_COPY.newtons} vector={props.analysis.friction} /><SummaryValue label={UI_COPY.netForce} unit={UI_COPY.newtons} vector={props.analysis.netForce} /></div><div><SummaryValue label={UI_COPY.acceleration} unit={UI_COPY.metersPerSecondSquared} vector={props.analysis.acceleration} /><SummaryValue label={UI_COPY.velocity} unit={UI_COPY.metersPerSecond} vector={props.body.velocity} /><SummaryValue label={UI_COPY.position} unit={UI_COPY.meters} vector={props.body.position} /></div><p>{props.isRunning ? UI_COPY.forceMotionRunning : UI_COPY.forceMotionReady}</p><small>{UI_COPY.forceMotionModelNote}</small></section>;
}

function SummaryValue(props: { readonly label: string; readonly unit: string; readonly vector: Vector2 }) {
  return <dl><dt>{props.label}</dt><dd>({format(props.vector.x)}, {format(props.vector.y)}) {props.unit}</dd></dl>;
}

function format(value: number): string {
  return value.toFixed(FORCE_MOTION_DECIMALS);
}
