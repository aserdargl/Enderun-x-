interface VectorRotationSurfaceProps {
  readonly size: number;
}

/** Provides one full-canvas pointer target behind every rotatable vector scene. */
export function VectorRotationSurface(props: VectorRotationSurfaceProps) {
  return <rect className="vector-rotation-surface" height={props.size} width={props.size} x="0" y="0" />;
}

