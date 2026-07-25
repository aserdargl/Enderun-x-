import { CALCULUS_ERRORS } from "../constants/calculusConstants";
import { FUNCTION_CONSTANTS, FUNCTION_EXPRESSION_TOKEN_PATTERN, FUNCTION_NAMES } from "../constants/functionExpressionConstants";
import { failure, success, type Result } from "../../shared/Result";
import type { IFunctionExpressionEvaluator } from "./IFunctionExpressionEvaluator";

interface TokenCursor { readonly tokens: readonly string[]; index: number; readonly variables: Readonly<Record<string, number>>; }

/** Safely evaluates mathematical functions without dynamic code execution. */
export class FunctionExpressionEvaluator implements IFunctionExpressionEvaluator {
  /** Evaluates arithmetic, constants, variables, and the supported function catalog. */
  public evaluate(expression: string, variables: Readonly<Record<string, number>>): Result<number> {
    const normalized = normalize(expression);
    const tokens = normalized.match(FUNCTION_EXPRESSION_TOKEN_PATTERN) ?? [];
    if (tokens.join("") !== normalized) return failure(CALCULUS_ERRORS.invalidExpression);
    const cursor = { tokens, index: 0, variables };
    const value = parseExpression(cursor);
    if (!isValidResult(value, cursor)) return failure(CALCULUS_ERRORS.invalidExpression);
    return success(value);
  }
}

function parseExpression(cursor: TokenCursor): number | null {
  let value = parseTerm(cursor);
  while (value !== null && isAdditive(peek(cursor))) {
    const operator = take(cursor);
    const right = parseTerm(cursor);
    if (right === null) return null;
    value = operator === "+" ? value + right : value - right;
  }
  return value;
}

function parseTerm(cursor: TokenCursor): number | null {
  let value = parseUnary(cursor);
  while (value !== null && isMultiplicative(peek(cursor))) {
    const operator = take(cursor);
    const right = parseUnary(cursor);
    if (right === null || operator === "/" && right === 0) return null;
    value = operator === "*" ? value * right : value / right;
  }
  return value;
}

function parsePower(cursor: TokenCursor): number | null {
  const base = parsePrimary(cursor);
  if (base === null || peek(cursor) !== "^") return base;
  take(cursor);
  const exponent = parseUnary(cursor);
  return exponent === null ? null : base ** exponent;
}

function parseUnary(cursor: TokenCursor): number | null {
  if (!isAdditive(peek(cursor))) return parsePower(cursor);
  const sign = take(cursor);
  const value = parseUnary(cursor);
  if (value === null) return null;
  return sign === "-" ? -value : value;
}

function parsePrimary(cursor: TokenCursor): number | null {
  const token = take(cursor);
  if (token && token in cursor.variables) return cursor.variables[token];
  if (token === "(") return parseParenthesized(cursor);
  if (token && token in FUNCTION_CONSTANTS) return FUNCTION_CONSTANTS[token];
  if (token && token in FUNCTION_NAMES) return parseFunction(cursor, token);
  const value = Number(token);
  return token && Number.isFinite(value) ? value : null;
}

function parseFunction(cursor: TokenCursor, name: string): number | null {
  if (take(cursor) !== "(") return null;
  const value = parseExpression(cursor);
  if (value === null || take(cursor) !== ")") return null;
  return applyFunction(name, value);
}

function applyFunction(name: string, value: number): number {
  const functions: Readonly<Record<string, (input: number) => number>> = {
    sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos,
    atan: Math.atan, sqrt: Math.sqrt, abs: Math.abs, exp: Math.exp,
    ln: Math.log, log: Math.log10, floor: Math.floor, ceil: Math.ceil,
  };
  return functions[name](value);
}

function parseParenthesized(cursor: TokenCursor): number | null {
  const value = parseExpression(cursor);
  return take(cursor) === ")" ? value : null;
}

function normalize(expression: string): string {
  const compact = expression.toLowerCase().replace(/\s+/g, "").replaceAll("π", "pi").replaceAll("×", "*").replaceAll("÷", "/");
  return expandVariables(compact)
    .replace(/(\d|\)|(?<![a-z])[a-z])(?=\()/g, "$1*")
    .replace(/(\d|\))(?=[a-z])/g, "$1*")
    .replace(/(\)|pi|e|[a-z])(?=(?:sin|cos|tan|asin|acos|atan|sqrt|abs|exp|ln|log|floor|ceil)\()/g, "$1*");
}

function expandVariables(expression: string): string {
  return expression.replace(/[a-z]+/g, (name) => isKnownIdentifier(name) ? name : [...name].join("*"));
}

function isKnownIdentifier(name: string): boolean {
  return name in FUNCTION_NAMES || name in FUNCTION_CONSTANTS;
}

function isValidResult(value: number | null, cursor: TokenCursor): value is number {
  return value !== null && cursor.index === cursor.tokens.length && Number.isFinite(value);
}

function isAdditive(token: string | undefined): boolean { return token === "+" || token === "-"; }
function isMultiplicative(token: string | undefined): boolean { return token === "*" || token === "/"; }
function peek(cursor: TokenCursor): string | undefined { return cursor.tokens[cursor.index]; }
function take(cursor: TokenCursor): string | undefined { return cursor.tokens[cursor.index++]; }
