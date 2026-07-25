const ASCII_MULTIPLICATION_MARKS = ["xx", "·"] as const;

/** Converts MathLive ASCII output into the calculator expression language. */
export function convertCalculusExpression(expression: string): string {
  return ASCII_MULTIPLICATION_MARKS.reduce(replaceMultiplicationMark, expression);
}

function replaceMultiplicationMark(expression: string, mark: string): string {
  return expression.replaceAll(mark, "*");
}

