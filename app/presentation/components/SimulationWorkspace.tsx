import type { ParameterBoundary } from "../../domain/constants/parameterBoundaryConstants";
import type { EquationId } from "../../domain/entities/EquationDefinition";
import type { SimulationMetricId } from "../../domain/entities/SimulationMetric";
import type { SimulationParameter } from "../../domain/entities/SimulationParameter";
import type { SpringMassState } from "../../domain/entities/SpringMassState";
import type { SpringMechanics } from "../../domain/entities/SpringMechanics";
import type { SystemOrientation } from "../../domain/entities/SystemOrientation";
import type { Result } from "../../shared/Result";
import type { GraphRenderModel } from "../models/GraphRenderModel";
import type { GraphMetricDefinition } from "../models/GraphMetricDefinition";
import type { IMassDragService } from "../services/IMassDragService";
import { UI_COPY } from "../../domain/constants/uiCopy";
import { DetachablePanel } from "./DetachablePanel";
import { MotionViewport } from "./MotionViewport";
import { ParameterPanel } from "./ParameterPanel";
import { ResponseGraph } from "./ResponseGraph";
import { StaticResponseGraph } from "./StaticResponseGraph";

interface SimulationWorkspaceProps {
  readonly parameters: SimulationParameter[];
  readonly activeEquationId: EquationId;
  readonly state: SpringMassState;
  readonly mechanics: SpringMechanics;
  readonly graphModel: GraphRenderModel;
  readonly graphMetric: GraphMetricDefinition<SimulationMetricId>;
  readonly graphMetricOptions: readonly GraphMetricDefinition<SimulationMetricId>[];
  readonly staticGraphModel: GraphRenderModel;
  readonly staticGraphMetric: GraphMetricDefinition<SimulationMetricId>;
  readonly massPosition: number;
  readonly equilibriumPosition: number;
  readonly dragService: IMassDragService;
  readonly onParameterChange: (id: string, value: number) => void;
  readonly onParameterBoundaryChange: (id: string, boundary: ParameterBoundary, value: number) => Result<void>;
  readonly onOrientationChange: (orientation: SystemOrientation) => void;
  readonly onGraphMetricChange: (value: SimulationMetricId) => void;
  readonly onStaticGraphMetricChange: (value: SimulationMetricId) => void;
  readonly onRelease: (positionM: number, velocityMPerS: number) => void;
  readonly exportTargetId: string;
}

/** Composes parameters, motion, and the synchronized response graph. */
export function SimulationWorkspace(props: SimulationWorkspaceProps) {
  return (
    <div className="workspace-grid">
      <ParameterPanel activeEquationId={props.activeEquationId} parameters={props.parameters} mechanics={props.mechanics} orientation={props.state.orientation} onChange={props.onParameterChange} onBoundaryChange={props.onParameterBoundaryChange} onOrientationChange={props.onOrientationChange} />
      <div className="visual-stack" id={props.exportTargetId}><div className={`simulation-layout ${props.state.orientation}`}>{renderMotionWindow(props)}{renderGraphWindow(props)}</div><StaticResponseGraph model={props.staticGraphModel} metric={props.staticGraphMetric} metricOptions={props.graphMetricOptions} orientation={props.state.orientation} onMetricChange={props.onStaticGraphMetricChange} /></div>
    </div>
  );
}

function renderMotionWindow(props: SimulationWorkspaceProps) {
  return <DetachablePanel floatLabel={UI_COPY.floatMotionViewport} title={UI_COPY.viewportTitle} variant="motion">{renderMotion(props)}</DetachablePanel>;
}

function renderGraphWindow(props: SimulationWorkspaceProps) {
  return <DetachablePanel floatLabel={UI_COPY.floatResponseGraph} title={UI_COPY.graphTitle} variant="graph"><ResponseGraph model={props.graphModel} metric={props.graphMetric} metricOptions={props.graphMetricOptions} orientation={props.state.orientation} onMetricChange={props.onGraphMetricChange} /></DetachablePanel>;
}

function renderMotion(props: SimulationWorkspaceProps) {
  return <MotionViewport key={`motion-${props.state.orientation}`} massPosition={props.massPosition} equilibriumPosition={props.equilibriumPosition} orientation={props.state.orientation} staticExtensionM={props.mechanics.staticExtensionM} activeCoilCount={props.state.activeCoilCount} meanCoilDiameterMm={props.state.meanCoilDiameterMm} wireDiameterMm={props.state.wireDiameterMm} dragService={props.dragService} onRelease={props.onRelease} />;
}
