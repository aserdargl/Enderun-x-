import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { createServer } from "vite";

const VITE_OPTIONS = { appType: "custom", configFile: false, server: { hmr: false, middlewareMode: true } };
const BASE_REQUEST = { expression: "x", operationId: "value", operationVariable: "x", variables: [{ name: "x", mode: "value", value: 2 }], xValue: 2, lowerBound: 0, upperBound: 1, step: 0.5, rangeMinimum: -4, rangeMaximum: 4 };

async function loadCalculus() {
  const server = await createServer(VITE_OPTIONS);
  const evaluatorModule = await server.ssrLoadModule("/app/domain/services/FunctionExpressionEvaluator.ts");
  const serviceModule = await server.ssrLoadModule("/app/domain/services/NumericalCalculusService.ts");
  const notationModule = await server.ssrLoadModule("/app/presentation/services/CalculusNotationInterpreter.ts");
  const evaluator = new evaluatorModule.FunctionExpressionEvaluator();
  const symbolic = { analyze: () => "symbolic-result" };
  return { evaluator, interpret: notationModule.interpretCalculusNotation, service: new serviceModule.NumericalCalculusService(evaluator, symbolic), close: () => server.close() };
}

test("evaluates the supported scientific expression language without dynamic code", async () => {
  const runtime = await loadCalculus();
  try {
    assert.equal(runtime.evaluator.evaluate("2x + sin(pi/2) + sqrt(9)", { x: 3 }).value, 10);
    assert.equal(runtime.evaluator.evaluate("ax+b", { a: 2, x: 3, b: 4 }).value, 10);
    assert.equal(runtime.evaluator.evaluate("-2^2 + 2^-2", { x: 0 }).value, -3.75);
    assert.equal(runtime.evaluator.evaluate("globalThis.process.exit()", { x: 0 }).isSuccess, false);
  } finally { await runtime.close(); }
});

test("detects arbitrary variables and preserves direct values", async () => {
  const server = await createServer(VITE_OPTIONS);
  try {
    const detectorModule = await server.ssrLoadModule("/app/domain/services/CalculusVariableDetector.ts");
    const detector = new detectorModule.CalculusVariableDetector();
    const detected = detector.detect("a*x + b + sin(y) + pi", []);
    assert.deepEqual(detected.map((item) => item.name), ["a", "x", "b", "y"]);
    assert.deepEqual(detector.detect("ax+b", []).map((item) => item.name), ["a", "x", "b"]);
    const valued = detected.map((item) => item.name === "a" ? { ...item, mode: "value", value: 2 } : item);
    assert.deepEqual(detector.detect("a*x+c", valued).map((item) => [item.name, item.mode, item.value]), [["a", "value", 2], ["x", "symbolic", 1], ["c", "symbolic", 1]]);
  } finally { await server.close(); }
});

test("calculates derivative, integral, summation, and finite difference", async () => {
  const runtime = await loadCalculus();
  try {
    const derivative = runtime.service.analyze({ ...BASE_REQUEST, expression: "x^3", operationId: "derivative" });
    const integral = runtime.service.analyze({ ...BASE_REQUEST, expression: "sin(x)", operationId: "integral", upperBound: Math.PI });
    const sum = runtime.service.analyze({ ...BASE_REQUEST, operationId: "summation", lowerBound: 1, upperBound: 100 });
    const difference = runtime.service.analyze({ ...BASE_REQUEST, expression: "x^2", operationId: "difference" });
    const secondDerivative = runtime.service.analyze({ ...BASE_REQUEST, expression: "x^3", operationId: "second-derivative" });
    const limit = runtime.service.analyze({ ...BASE_REQUEST, expression: "sin(x)/x", operationId: "limit", variables: [{ name: "x", mode: "value", value: 0 }], xValue: 0 });
    assert.ok(Math.abs(derivative.value.value - 12) < 1e-5);
    assert.ok(Math.abs(integral.value.value - 2) < 1e-8);
    assert.equal(sum.value.value, 5050);
    assert.ok(Math.abs(difference.value.value - 2.25) < 1e-10);
    assert.ok(Math.abs(secondDerivative.value.value - 12) < 1e-5);
    assert.ok(Math.abs(limit.value.value - 1) < 1e-8);
  } finally { await runtime.close(); }
});

test("keeps symbolic parameters or evaluates their assigned values", async () => {
  const runtime = await loadCalculus();
  try {
    const symbolic = runtime.service.analyze({ ...BASE_REQUEST, expression: "a*x+b", operationId: "derivative", variables: [{ name: "a", mode: "symbolic", value: 1 }, { name: "x", mode: "value", value: 2 }, { name: "b", mode: "symbolic", value: 1 }] });
    const numerical = runtime.service.analyze({ ...BASE_REQUEST, expression: "a*x+b", operationId: "derivative", variables: [{ name: "a", mode: "value", value: 3 }, { name: "x", mode: "value", value: 2 }, { name: "b", mode: "value", value: 4 }] });
    assert.equal(symbolic.value.value, null);
    assert.ok(Math.abs(numerical.value.value - 3) < 1e-8);
  } finally { await runtime.close(); }
});

test("routes every Calculus variable through the detected-variable source", async () => {
  const [lab, panel, hook, evaluator] = await Promise.all([
    readFile(new URL("../app/presentation/components/CalculusLab.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/components/CalculusVariablePanel.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/hooks/useCalculusLab.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/domain/services/FunctionExpressionEvaluator.ts", import.meta.url), "utf8"),
  ]);
  assert.match(lab, /<CalculusVariablePanel[\s\S]*onVariableChange=\{lab\.updateVariable\}/);
  assert.match(panel, /CALCULUS_VARIABLE_MODES\.symbolic[\s\S]*CALCULUS_VARIABLE_MODES\.value/);
  assert.match(panel, /variableSummary[\s\S]*VariableSelector[\s\S]*VariableControls/);
  assert.match(panel, /findSelectedVariable[\s\S]*preferredName/);
  assert.doesNotMatch(panel, /variables\.map\(\(variable\) => <VariableRow|className="calculus-variable-row"/);
  assert.match(hook, /detector\.detect[\s\S]*selectOperationVariable/);
  assert.doesNotMatch(evaluator, /token === "x"|evaluate\(expression: string, xValue: number\)/);
});

test("interprets calculus operators entered directly in the mathematical field", async () => {
  const runtime = await loadCalculus();
  try {
    assert.deepEqual(runtime.interpret("(d)/(d x)x^2"), { expression: "x^2", operationId: "derivative", operationVariable: "x" });
    assert.deepEqual(runtime.interpret("(d^2)/(d x^2)x^3"), { expression: "x^3", operationId: "second-derivative", operationVariable: "x" });
    assert.deepEqual(runtime.interpret("int_0^pi sin(x) d x"), { expression: "sin(x)", operationId: "integral", operationVariable: "x", lowerBound: 0, upperBound: Math.PI });
    assert.deepEqual(runtime.interpret("int sin(x) d x"), { expression: "sin(x)", operationId: "indefinite-integral", operationVariable: "x" });
    assert.deepEqual(runtime.interpret("sum_(x=1)^(10)x"), { expression: "x", operationId: "summation", operationVariable: "x", lowerBound: 1, upperBound: 10 });
    assert.deepEqual(runtime.interpret("lim_(x->0)(sin(x))/(x)"), { expression: "(sin(x))/(x)", operationId: "limit", operationVariable: "x", xValue: 0 });
    assert.deepEqual(runtime.interpret("int_0^1 i^2 d i"), { expression: "i^2", operationId: "integral", operationVariable: "i", lowerBound: 0, upperBound: 1 });
    assert.deepEqual(runtime.interpret("Delta_(0.5)x^2"), { expression: "x^2", operationId: "difference", step: 0.5 });
  } finally { await runtime.close(); }
});

test("propagates a non-x variable through derivative and integral notation", async () => {
  const server = await createServer(VITE_OPTIONS);
  try {
    const notationModule = await server.ssrLoadModule("/app/presentation/services/CalculusVariableNotation.ts");
    const notation = notationModule.createCalculusVariableNotation("i");
    assert.equal(notation.operations.find((item) => item.id === "derivative").symbol, "d/di");
    assert.equal(notation.operations.find((item) => item.id === "second-derivative").symbol, "d²/di²");
    assert.equal(notation.keypad.find((item) => item.label === "∫").latex, "\\int #0\\,\\mathrm{d}i");
    assert.equal(notation.evaluationLabel, "i =");
    assert.deepEqual(notationModule.createCalculusVariableNotation("i").functionSymbol, "f(i)");
  } finally { await server.close(); }
});

test("wires Calculus through the catalog, composition root, and shared graph contract", async () => {
  const paths = ["../app/presentation/constants/mathematicsFoundations.ts", "../app/presentation/components/StudioShell.tsx", "../app/presentation/components/LazyStudioWorkspace.tsx", "../app/presentation/services/calculusComposition.ts", "../app/presentation/components/CalculusGraph.tsx", "../app/presentation/components/CalculusMathInput.tsx"];
  const [catalog, shell, lazyWorkspace, composition, graph, mathInput] = await Promise.all(paths.map((path) => readFile(new URL(path, import.meta.url), "utf8")));
  assert.match(catalog, /calculusWorkbench[\s\S]*isAvailable: true/);
  assert.match(lazyWorkspace, /SIMULATION_TOPIC_IDS\.calculusWorkbench[\s\S]*<CalculusWorkspace/);
  assert.match(composition, /new NumericalCalculusService\(expressionEvaluator, symbolicService\)/);
  assert.match(graph, /<VisualizationSurface className="calculus-graph-card"/);
  assert.match(mathInput, /<math-field[\s\S]*getValue\("ascii-math"\)/);
  assert.doesNotMatch(`${shell}\n${graph}`, /new NumericalCalculusService|new FunctionExpressionEvaluator/);
  assert.doesNotMatch(shell, /CalculusLab|ComputeEngine/);
});

test("keeps all detachable Calculus areas on the shared external-window path", async () => {
  const [lab, panel, hook, closureMonitor, constants] = await Promise.all([
    readFile(new URL("../app/presentation/components/CalculusLab.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/components/DetachablePanel.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/hooks/useExternalWindow.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/services/ExternalWindowClosureMonitor.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/constants/externalWindowConstants.ts", import.meta.url), "utf8"),
  ]);
  assert.match(lab, /variant=\{EXTERNAL_WINDOW_VARIANTS\.calculusGraph\}[\s\S]*<CalculusGraph/);
  assert.match(lab, /variant=\{EXTERNAL_WINDOW_VARIANTS\.calculusExpression\}[\s\S]*<CalculusExpressionEditor/);
  assert.match(lab, /variant=\{EXTERNAL_WINDOW_VARIANTS\.calculusOperation\}[\s\S]*<CalculusOperationPanel/);
  assert.match(panel, /useExternalWindow\(props\.title, props\.variant\)/);
  assert.match(hook, /monitorExternalWindowClosure/);
  assert.match(hook, /handlePopupClosed[\s\S]*setContainer\(null\)/);
  assert.match(closureMonitor, /onClosed\(\)[\s\S]*popup\.closed/);
  assert.match(constants, /"calculus-graph"[\s\S]*"calculus-expression"[\s\S]*"calculus-operation"/);
  assert.doesNotMatch(lab, /useExternalWindow|createPortal|window\.open/);
});

test("returns detached content when the external window closes", async () => {
  const server = await createServer(VITE_OPTIONS);
  try {
    const monitorModule = await server.ssrLoadModule("/app/presentation/services/ExternalWindowClosureMonitor.ts");
    let intervalCallback = () => {};
    let unloadCallback = () => {};
    let closeCount = 0;
    let clearedInterval = 0;
    const scheduler = { clearInterval: (id) => { clearedInterval = id; }, setInterval: (callback) => { intervalCallback = callback; return 7; } };
    const popup = { closed: false, addEventListener: (_type, callback) => { unloadCallback = callback; } };
    monitorModule.monitorExternalWindowClosure(scheduler, popup, () => { closeCount += 1; });
    popup.closed = true;
    intervalCallback();
    unloadCallback();
    assert.deepEqual({ closeCount, clearedInterval }, { closeCount: 1, clearedInterval: 7 });
  } finally { await server.close(); }
});

test("loads MathLive inside detached documents before mounting mathematical notation", async () => {
  const [page, loader, hook, mathInput, constants] = await Promise.all([
    readFile(new URL("../app/external-window/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/services/MathLiveLoader.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/hooks/useExternalWindow.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/components/CalculusMathInput.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/constants/mathLiveConstants.ts", import.meta.url), "utf8"),
  ]);
  assert.match(page, /await loadMathLive\(\)[\s\S]*EXTERNAL_WINDOW_READY_EVENT/);
  assert.match(loader, /MathfieldElement\.fontsDirectory = MATHLIVE_FONTS_DIRECTORY/);
  assert.match(constants, /MATHLIVE_FONTS_DIRECTORY = "\/mathlive-fonts"/);
  assert.match(hook, /EXTERNAL_WINDOW_READY_EVENT[\s\S]*customElements\.get\("math-field"\)/);
  assert.match(mathInput, /typeof field\.setValue !== "function"/);
  assert.doesNotMatch(hook, /window\.open\(""|copyDocumentStyles|body\.replaceChildren/);
});

test("keeps direct mathematical notation as the only Calculus expression input", async () => {
  const [editor, mathInput, converter, hook, keypad, styles, packageFile] = await Promise.all([
    readFile(new URL("../app/presentation/components/CalculusExpressionEditor.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/components/CalculusMathInput.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/services/CalculusExpressionConverter.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/hooks/useCalculusLab.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/services/CalculusVariableNotation.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);
  assert.match(editor, /field\.insert\(latex[\s\S]*insertionMode: "replaceSelection"/);
  assert.match(mathInput, /useMathLiveReady/);
  assert.match(mathInput, /<math-field/);
  assert.doesNotMatch(mathInput, /import "mathlive"/);
  assert.match(`${editor}\n${mathInput}`, /convertCalculusExpression/);
  assert.match(converter, /ASCII_MULTIPLICATION_MARKS[\s\S]*replaceAll/);
  assert.match(hook, /latexExpression[\s\S]*updateMathematicalExpression/);
  assert.match(hook, /interpretCalculusNotation/);
  assert.match(keypad, /label: "∫ₐᵇ"[\s\S]*label: "∫"[\s\S]*label: `d\/d\$\{variable\}`[\s\S]*label: `d²\/d\$\{variable\}²`[\s\S]*label: "Σ"[\s\S]*label: "lim"[\s\S]*label: "Δ"/);
  assert.match(styles, /::part\(virtual-keyboard-toggle\)/);
  assert.match(packageFile, /"mathlive": "\^0\.110\.0"/);
  assert.doesNotMatch(`${editor}\n${mathInput}\n${hook}`, /<input id="calculus-expression"|appendToken|replaceAll\("xx"|<span>f\(x\) =<\/span>/);
});

test("places the graph above the controls and the operation solution last", async () => {
  const [lab, panel, solution, equationBuilder, formatter, styles] = await Promise.all([
    readFile(new URL("../app/presentation/components/CalculusLab.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/components/CalculusOperationPanel.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/components/CalculusOperationSolution.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/services/CalculusOperationEquationBuilder.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/services/CalculusValueFormatter.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  assert.ok(lab.indexOf("<CalculusGraph") < lab.indexOf("<div className=\"calculus-controls\">"));
  assert.ok(lab.indexOf("<CalculusOperationSolution") > lab.indexOf("<footer className=\"calculus-capabilities\">"));
  assert.match(lab, /<CalculusOperationPanel analysis=\{lab\.analysis\}/);
  assert.doesNotMatch(panel, /CalculusOperationSolution/);
  assert.match(solution, /buildCalculusOperationEquation\(props\.request, solution\)[\s\S]*CalculusMathDisplay/);
  assert.match(equationBuilder, /buildLeftSide[\s\S]*formatCalculusSolutionLatex/);
  assert.match(formatter, /formatCalculusValue/);
  assert.match(styles, /\.calculus-controls\s*\{[\s\S]*?grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(styles, /\.calculus-operation-solution\s*\{[\s\S]*?min-height: 84px/);
  assert.doesNotMatch(styles, /@media[\s\S]*?\.calculus-controls\s*\{\s*grid-template-columns:\s*1fr/);
});

test("writes the selected operation equation before the solution", async () => {
  const server = await createServer(VITE_OPTIONS);
  try {
    const equationModule = await server.ssrLoadModule("/app/presentation/services/CalculusOperationEquationBuilder.ts");
    const build = equationModule.buildCalculusOperationEquation;
    const display = (equation) => `\\displaystyle ${equation}`;
    assert.equal(build({ ...BASE_REQUEST, expression: "x^2", operationId: "derivative" }, "2x"), display("\\frac{\\mathrm{d}}{\\mathrm{d}x}\\left(x^2\\right)\\;=\\;2x"));
    assert.equal(build({ ...BASE_REQUEST, expression: "sin(x)", operationId: "integral", lowerBound: 0, upperBound: 3 }, "2"), display("\\int_{0}^{3}\\sin(x)\\,\\mathrm{d}x\\;=\\;2"));
    assert.equal(build({ ...BASE_REQUEST, expression: "x", operationId: "indefinite-integral" }, "\\frac{x^2}{2}+C"), display("\\int x\\,\\mathrm{d}x\\;=\\;\\frac{x^2}{2}+C"));
    assert.equal(build({ ...BASE_REQUEST, expression: "i^2", operationId: "derivative", operationVariable: "i" }, "2i"), display("\\frac{\\mathrm{d}}{\\mathrm{d}i}\\left(i^2\\right)\\;=\\;2i"));
    assert.equal(build({ ...BASE_REQUEST, expression: "i", operationId: "indefinite-integral", operationVariable: "i" }, "\\frac{i^2}{2}+C"), display("\\int i\\,\\mathrm{d}i\\;=\\;\\frac{i^2}{2}+C"));
    assert.equal(build({ ...BASE_REQUEST, operationId: "limit", xValue: 0 }, "1e-7"), display("\\lim_{x\\to 0}\\left(x\\right)\\;=\\;1\\times 10^{-7}"));
  } finally { await server.close(); }
});

test("never exposes raw LaTeX while the mathematical display is loading", async () => {
  const display = await readFile(new URL("../app/presentation/components/CalculusMathDisplay.tsx", import.meta.url), "utf8");
  assert.match(display, /CALCULUS_MATH_LOADING_PLACEHOLDER/);
  assert.doesNotMatch(display, /<code>\{props\.latex\}<\/code>/);
});

test("keeps the removed Calculus hero out of every source path", async () => {
  const [lab, copy, styles] = await Promise.all([
    readFile(new URL("../app/presentation/components/CalculusLab.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/domain/constants/uiCopy.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  assert.doesNotMatch(lab, /calculus-hero|calculusEyebrow|calculusTitle|calculusDescription/);
  assert.doesNotMatch(copy, /calculusEyebrow|calculusTitle|calculusDescription|See the operation/);
  assert.doesNotMatch(styles, /\.calculus-hero/);
});

test("renders the evaluation point from the selected operation variable", async () => {
  const [panel, notation, styles] = await Promise.all([
    readFile(new URL("../app/presentation/components/CalculusOperationPanel.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/services/CalculusVariableNotation.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  assert.match(panel, /evaluationLabel = createCalculusVariableNotation[\s\S]*<NumberField isEquation label=\{evaluationLabel\} name="xValue"/);
  assert.match(notation, /evaluationLabel: `\$\{normalized\} =`/);
  assert.match(styles, /label\.is-equation[\s\S]*justify-content: flex-start/);
});

test("places Result across from the operation variable and removes the standalone result path", async () => {
  const [lab, panel, inlineResult, styles] = await Promise.all([
    readFile(new URL("../app/presentation/components/CalculusLab.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/components/CalculusOperationPanel.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/components/CalculusInlineResult.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  assert.match(panel, /calculus-parameter-inputs[\s\S]*<CalculusInlineResult analysis=\{props\.analysis\}/);
  assert.match(inlineResult, /calculus-inline-result[\s\S]*calculusResult\} =/);
  assert.match(inlineResult, /result === null \? "—" : formatCalculusValue\(result\)/);
  assert.doesNotMatch(lab, /CalculusResultPanel|calculus-result-card/);
  assert.doesNotMatch(styles, /\.calculus-result-card/);
});

test("returns symbolic solutions instead of repeating the selected operation", async () => {
  const server = await createServer(VITE_OPTIONS);
  try {
    const engineModule = await import("@cortex-js/compute-engine");
    const symbolicModule = await server.ssrLoadModule("/app/infrastructure/ComputeEngineCalculusService.ts");
    const symbolic = new symbolicModule.ComputeEngineCalculusService(new engineModule.ComputeEngine());
    assert.equal(symbolic.analyze({ ...BASE_REQUEST, expression: "x^3-4*x", operationId: "derivative" }), "3x^2-4");
    assert.equal(symbolic.analyze({ ...BASE_REQUEST, expression: "sin(x)", operationId: "indefinite-integral" }), "-\\cos(x)+C");
    assert.equal(symbolic.analyze({ ...BASE_REQUEST, expression: "i", operationId: "indefinite-integral", operationVariable: "i", variables: [{ name: "i", mode: "symbolic", value: 1 }] }), "\\frac{i^2}{2}+C");
  } finally { await server.close(); }
});

test("keeps definite and indefinite integral operations distinct", async () => {
  const [constants, panel, service] = await Promise.all([
    readFile(new URL("../app/presentation/services/CalculusVariableNotation.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/presentation/components/CalculusOperationPanel.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/infrastructure/ComputeEngineCalculusService.ts", import.meta.url), "utf8"),
  ]);
  assert.match(constants, /calculusIntegral, symbol: "∫ₐᵇ"/);
  assert.match(constants, /calculusIndefiniteIntegral, symbol: "∫"/);
  assert.match(panel, /indefiniteIntegral\) return null/);
  assert.match(service, /indefiniteIntegral[\s\S]*addIntegrationConstant/);
});

test("shows signed integral regions only for the definite integral path", async () => {
  const [graph, copy, styles] = await Promise.all([
    readFile(new URL("../app/presentation/components/CalculusGraph.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/domain/constants/uiCopy.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  assert.match(graph, /operationId === CALCULUS_OPERATION_IDS\.integral[\s\S]*<IntegralArea/);
  assert.match(graph, /data-calculus-integral-area="true"/);
  assert.match(graph, /createIntegralBounds[\s\S]*lowerBound[\s\S]*upperBound/);
  assert.doesNotMatch(graph, /CALCULUS_OPERATION_IDS\.indefiniteIntegral[\s\S]*<IntegralArea/);
  assert.match(copy, /calculusPositiveContribution[\s\S]*calculusNegativeContribution/);
  assert.match(styles, /\.calculus-integral-positive[\s\S]*\.calculus-integral-negative/);
});

test("marks direct operation-variable values and removes the symbolic point path", async () => {
  const server = await createServer(VITE_OPTIONS);
  try {
    const pointModule = await server.ssrLoadModule("/app/presentation/services/CalculusEvaluationPoint.ts");
    const analysis = { value: 4, symbolicResult: "4", functionPoints: [], resultPoints: [] };
    assert.deepEqual(pointModule.createCalculusEvaluationPoint(BASE_REQUEST, analysis), { x: 2, y: 4 });
    const symbolic = { ...BASE_REQUEST, variables: [{ name: "x", mode: "symbolic", value: 2 }] };
    assert.equal(pointModule.createCalculusEvaluationPoint(symbolic, analysis), undefined);
    assert.equal(pointModule.createCalculusEvaluationPoint({ ...BASE_REQUEST, operationId: "integral" }, analysis), undefined);
  } finally { await server.close(); }
});

test("renders the direct-value point through the shared Calculus graph", async () => {
  const [graph, copy, styles] = await Promise.all([
    readFile(new URL("../app/presentation/components/CalculusGraph.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/domain/constants/uiCopy.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  assert.match(graph, /createCalculusEvaluationPoint[\s\S]*data-calculus-evaluation-point="true"/);
  assert.match(copy, /calculusSelectedValue/);
  assert.match(styles, /\.calculus-evaluation-point > circle/);
});
