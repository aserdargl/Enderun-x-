import { UI_COPY } from "../../domain/constants/uiCopy";
import { SYSTEM_ORIENTATIONS, type SystemOrientation } from "../../domain/entities/SystemOrientation";

interface SystemOrientationControlProps {
  readonly orientation: SystemOrientation;
  readonly onChange: (orientation: SystemOrientation) => void;
}

/** Renders the Motion Viewport orientation selector. */
export function SystemOrientationControl(props: SystemOrientationControlProps) {
  return (
    <div className="orientation-control" role="group" aria-label={UI_COPY.orientationControl}>
      <button type="button" aria-pressed={props.orientation === SYSTEM_ORIENTATIONS.horizontal} onClick={() => props.onChange(SYSTEM_ORIENTATIONS.horizontal)}>{UI_COPY.horizontalOrientation}</button>
      <button type="button" aria-pressed={props.orientation === SYSTEM_ORIENTATIONS.vertical} onClick={() => props.onChange(SYSTEM_ORIENTATIONS.vertical)}>{UI_COPY.verticalOrientation}</button>
    </div>
  );
}

