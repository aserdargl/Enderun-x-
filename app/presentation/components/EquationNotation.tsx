import type { ReactNode } from "react";
import { EQUATION_NOTATION_IDS, type EquationNotationId } from "../../domain/entities/EquationDefinition";

interface EquationNotationProps {
  readonly id: EquationNotationId;
  readonly label: string;
}

const RENDERERS: Record<EquationNotationId, () => ReactNode> = {
  [EQUATION_NOTATION_IDS.basicMotion]: () => <MotionEquation coordinate="q" />,
  [EQUATION_NOTATION_IDS.newtonLaw]: () => <><mo>∑</mo><mi>F</mi><mo>=</mo><mi>m</mi><Derivative symbol="q" order={2} /></>,
  [EQUATION_NOTATION_IDS.hookeLaw]: () => <><Subscript base="F" subscript="s" /><mo>=</mo><mo>−</mo><mi>k</mi><mi>q</mi></>,
  [EQUATION_NOTATION_IDS.effectiveMass]: () => <EffectiveMassDefinition />,
  [EQUATION_NOTATION_IDS.dampingForce]: () => <><Subscript base="F" subscript="c" /><mo>=</mo><mo>−</mo><mi>c</mi><Derivative symbol="q" order={1} /></>,
  [EQUATION_NOTATION_IDS.dampedMotion]: () => <MotionEquation coordinate="q" isDamped />,
  [EQUATION_NOTATION_IDS.shearModulus]: () => <ShearModulusEquation />,
  [EQUATION_NOTATION_IDS.springStiffness]: () => <SpringStiffnessEquation />,
  [EQUATION_NOTATION_IDS.wireLength]: () => <WireLengthEquation />,
  [EQUATION_NOTATION_IDS.springMass]: () => <SpringMassEquation />,
  [EQUATION_NOTATION_IDS.horizontalSystem]: () => <HorizontalSystemEquation />,
  [EQUATION_NOTATION_IDS.stickingCondition]: () => <StickingCondition />,
  [EQUATION_NOTATION_IDS.staticExtension]: () => <StaticExtensionEquation />,
  [EQUATION_NOTATION_IDS.verticalSystem]: () => <MotionEquation coordinate="y" isDamped />,
  [EQUATION_NOTATION_IDS.stateX]: () => <><mi>q</mi><mo>=</mo><mi>x</mi></>,
  [EQUATION_NOTATION_IDS.stateY]: () => <><mi>q</mi><mo>=</mo><mi>y</mi></>,
};

/** Renders a catalog equation with native mathematical layout. */
export function EquationNotation(props: EquationNotationProps) {
  return <math aria-label={props.label}>{RENDERERS[props.id]()}</math>;
}

function MotionEquation(props: { readonly coordinate: string; readonly isDamped?: boolean }) {
  return <><MotionTerms coordinate={props.coordinate} isDamped={props.isDamped} /><mo>=</mo><mn>0</mn></>;
}

function HorizontalSystemEquation() {
  return <><MotionTerms coordinate="x" isDamped /><mo>+</mo><mi>μ</mi><mi>m</mi><mi>g</mi><mspace width="0.2em" /><mi mathvariant="normal">sgn</mi><mo>(</mo><Derivative symbol="x" order={1} /><mo>)</mo><mo>=</mo><mn>0</mn></>;
}

function MotionTerms(props: { readonly coordinate: string; readonly isDamped?: boolean }) {
  return <><EffectiveMass isEnabled={props.isDamped} /><Derivative symbol={props.coordinate} order={2} />{props.isDamped && <><mo>+</mo><mi>c</mi><Derivative symbol={props.coordinate} order={1} /></>}<mo>+</mo><mi>k</mi><mi>{props.coordinate}</mi></>;
}

function EffectiveMass(props: { readonly isEnabled?: boolean }) {
  return props.isEnabled ? <Subscript base="m" subscript="eff" /> : <mi>m</mi>;
}

function EffectiveMassDefinition() {
  return <><Subscript base="m" subscript="eff" /><mo>=</mo><mi>m</mi><mo>+</mo><mfrac><Subscript base="m" subscript="s" /><mn>3</mn></mfrac></>;
}

function ShearModulusEquation() {
  return <><mi>G</mi><mo>=</mo><mfrac><mi>E</mi><mrow><mn>2</mn><mo>(</mo><mn>1</mn><mo>+</mo><mi>ν</mi><mo>)</mo></mrow></mfrac></>;
}

function SpringStiffnessEquation() {
  return <><mi>k</mi><mo>=</mo><mfrac><mrow><mi>G</mi><Power base="d" exponent="4" /></mrow><mrow><mn>8</mn><Power base="D" exponent="3" /><Subscript base="N" subscript="a" /></mrow></mfrac></>;
}

function WireLengthEquation() {
  return <><Subscript base="L" subscript="w" /><mo>=</mo><mi>π</mi><mi>D</mi><mo>(</mo><Subscript base="N" subscript="a" /><mo>+</mo><mn>2</mn><mo>)</mo></>;
}

function SpringMassEquation() {
  return <><Subscript base="m" subscript="s" /><mo>=</mo><mi>ρ</mi><Subscript base="L" subscript="w" /><mfrac><mrow><mi>π</mi><Power base="d" exponent="2" /></mrow><mn>4</mn></mfrac></>;
}

function StaticExtensionEquation() {
  return <><Subscript base="δ" subscript="eq" /><mo>=</mo><mfrac><mrow><mi>m</mi><mi>g</mi></mrow><mi>k</mi></mfrac></>;
}

function StickingCondition() {
  return <><Derivative symbol="x" order={1} /><mo>=</mo><Derivative symbol="x" order={2} /><mo>=</mo><mn>0</mn><mspace width="0.5em" /><mtext>when</mtext><mspace width="0.5em" /><mo>|</mo><mi>k</mi><mi>x</mi><mo>|</mo><mo>≤</mo><mi>μ</mi><mi>m</mi><mi>g</mi></>;
}

function Derivative(props: { readonly symbol: string; readonly order: 1 | 2 }) {
  return <mover accent="true"><mi>{props.symbol}</mi><mo>{props.order === 1 ? "˙" : "¨"}</mo></mover>;
}

function Subscript(props: { readonly base: string; readonly subscript: string }) {
  return <msub><mi>{props.base}</mi><mtext>{props.subscript}</mtext></msub>;
}

function Power(props: { readonly base: string; readonly exponent: string }) {
  return <msup><mi>{props.base}</mi><mn>{props.exponent}</mn></msup>;
}
