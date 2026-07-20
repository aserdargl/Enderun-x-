import { MASS_BLOCK_WIDTH_PX } from "../../domain/constants/simulationConstants";
import { UI_COPY } from "../../domain/constants/uiCopy";

interface MotionViewportProps {
  readonly massLeft: number;
  readonly springWidth: number;
}

/** Renders the spring-mass animation viewport. */
export function MotionViewport(props: MotionViewportProps) {
  return (
    <section className="motion-panel">
      <h2>{UI_COPY.viewportTitle}</h2>
      <div className="motion-stage">
        <div className="wall" />
        <div className="spring" style={{ width: props.springWidth }} />
        <div className="mass" style={{ left: props.massLeft, width: MASS_BLOCK_WIDTH_PX }} />
        <div className="track" />
      </div>
    </section>
  );
}

