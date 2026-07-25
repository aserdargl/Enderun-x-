import { useRef, type CSSProperties } from "react";
import {
  HORIZONTAL_SPRING_ANCHOR_PX,
  MASS_BLOCK_WIDTH_PX,
  VERTICAL_SPRING_ANCHOR_PX,
} from "../../domain/constants/simulationConstants";
import { UI_COPY } from "../../domain/constants/uiCopy";
import { SYSTEM_ORIENTATIONS, type SystemOrientation } from "../../domain/entities/SystemOrientation";
import { GRAPH_MARGIN_LEFT } from "../constants/graphConstants";
import {
  MOTION_SCENE_HEIGHT_PX,
  MOTION_SCENE_WIDTH_PX,
  HORIZONTAL_SCENE_TRANSLATE_PERCENT,
  MASS_AXIS_CENTER_DIVISOR,
  VERTICAL_SCENE_TRANSLATE_PERCENT,
  VERTICAL_SYSTEM_SUPPORT_WIDTH_PX,
} from "../constants/motionSceneConstants";
import { SPRING_VIEWBOX_HEIGHT } from "../constants/springVisualConstants";
import { useMassDrag } from "../hooks/useMassDrag";
import { useMotionSceneScale } from "../hooks/useMotionSceneScale";
import type { IMassDragService } from "../services/IMassDragService";
import { VisualizationSurface } from "../visualization/components/VisualizationSurface";
import { RealisticSpring } from "./RealisticSpring";

interface MotionViewportProps {
  readonly massPosition: number;
  readonly equilibriumPosition: number;
  readonly orientation: SystemOrientation;
  readonly staticExtensionM: number;
  readonly dragService: IMassDragService;
  readonly activeCoilCount: number;
  readonly meanCoilDiameterMm: number;
  readonly wireDiameterMm: number;
  readonly onRelease: (positionM: number, velocityMPerS: number) => void;
}

type SceneStyle = CSSProperties & {
  readonly "--mass-axis-position": string;
  readonly "--spring-anchor-position": string;
  readonly "--content-start-position": string;
  readonly "--vertical-mass-left-position": string;
  readonly "--vertical-spring-left-position": string;
  readonly "--vertical-support-width": string;
  readonly "--equilibrium-position": string;
};

/** Renders the selectable horizontal or vertical spring-mass viewport. */
export function MotionViewport(props: MotionViewportProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const sceneScale = useMotionSceneScale(canvasRef);
  const equilibriumOffsetM = props.orientation === SYSTEM_ORIENTATIONS.vertical ? props.staticExtensionM : 0;
  const drag = useMassDrag(props.massPosition, props.orientation, equilibriumOffsetM, props.dragService, sceneRef, props.onRelease);
  const sceneStyle = createSceneStyle(drag.displayedPosition, props.equilibriumPosition, props.orientation, sceneScale);
  return (
    <VisualizationSurface className={`motion-panel ${props.orientation}`}>
      <h2>{UI_COPY.viewportTitle}</h2>
      <div className="motion-canvas" ref={canvasRef}>
        <div className={`motion-scene ${props.orientation}${drag.isDragging ? " is-dragging" : ""}`} ref={sceneRef} style={sceneStyle}>{renderScene(props, drag)}</div>
      </div>
    </VisualizationSurface>
  );
}

function renderScene(props: MotionViewportProps, drag: ReturnType<typeof useMassDrag>) {
  const springProps = { activeCoilCount: props.activeCoilCount, meanCoilDiameterMm: props.meanCoilDiameterMm, wireDiameterMm: props.wireDiameterMm };
  return <><div className="wall" /><RealisticSpring {...springProps} orientation={props.orientation} /><button aria-label={UI_COPY.dragMass} className={`mass ${props.orientation}${drag.isDragging ? " is-dragging" : ""}`} type="button" style={{ width: MASS_BLOCK_WIDTH_PX }} onPointerDown={drag.onPointerDown} onPointerMove={drag.onPointerMove} onPointerUp={drag.onPointerUp} onPointerCancel={drag.onPointerCancel} />{renderEnvironment(props)}</>;
}

function renderEnvironment(props: MotionViewportProps) {
  if (props.orientation === SYSTEM_ORIENTATIONS.horizontal) return <div className="surface-track" />;
  return <><div className="equilibrium-marker"><span>{UI_COPY.equilibriumPosition}</span></div><div className="static-extension">{UI_COPY.staticExtension}: {(props.staticExtensionM * 1000).toFixed(1)} mm</div></>;
}

function createSceneStyle(position: number, equilibriumPosition: number, orientation: SystemOrientation, scale: number): SceneStyle {
  const anchor = orientation === SYSTEM_ORIENTATIONS.horizontal ? HORIZONTAL_SPRING_ANCHOR_PX : VERTICAL_SPRING_ANCHOR_PX;
  const verticalAxis = GRAPH_MARGIN_LEFT + MASS_BLOCK_WIDTH_PX / 2;
  const translatePercent = orientation === SYSTEM_ORIENTATIONS.vertical ? VERTICAL_SCENE_TRANSLATE_PERCENT : HORIZONTAL_SCENE_TRANSLATE_PERCENT;
  return {
    "--mass-axis-position": `${position}px`,
    "--spring-anchor-position": `${anchor}px`,
    "--content-start-position": `${GRAPH_MARGIN_LEFT}px`,
    "--vertical-mass-left-position": `${verticalAxis - MASS_BLOCK_WIDTH_PX / 2}px`,
    "--vertical-spring-left-position": `${verticalAxis - SPRING_VIEWBOX_HEIGHT / 2}px`,
    "--vertical-support-width": `${VERTICAL_SYSTEM_SUPPORT_WIDTH_PX}px`,
    "--equilibrium-position": `${equilibriumPosition + MASS_BLOCK_WIDTH_PX / MASS_AXIS_CENTER_DIVISOR}px`,
    height: MOTION_SCENE_HEIGHT_PX,
    width: MOTION_SCENE_WIDTH_PX,
    transform: `translate(0, ${translatePercent}%) scale(${scale})`,
  };
}
