import { SCALAR_EXPRESSION_ERRORS, SCALAR_EXPRESSION_TOKEN_PATTERN } from "../constants/scalarExpressionConstants";
import { failure, success, type Result } from "../../shared/Result";
import type { IScalarExpressionEvaluator } from "./IScalarExpressionEvaluator";

interface TokenCursor { readonly tokens: readonly string[]; index: number; readonly parameterValue: number; }

/** Safely evaluates arithmetic expressions containing numbers and t. */
export class ScalarExpressionEvaluator implements IScalarExpressionEvaluator {
  /** Evaluates +, -, *, /, ^, parentheses, and implicit multiplication by t. */
  public evaluate(expression: string, parameterValue: number): Result<number> {
    const normalized = normalize(expression);
    const tokens = normalized.match(SCALAR_EXPRESSION_TOKEN_PATTERN) ?? [];
    if (tokens.join("") !== normalized) return failure(SCALAR_EXPRESSION_ERRORS.invalid);
    const cursor = { tokens, index: 0, parameterValue };
    const value = parseExpression(cursor);
    if (value === null || cursor.index !== tokens.length || !Number.isFinite(value)) return failure(SCALAR_EXPRESSION_ERRORS.invalid);
    return success(value);
  }
}

function parseExpression(cursor: TokenCursor): number | null {
  let value = parseTerm(cursor);
  while (value !== null && isOneOf(peek(cursor), "+", "-")) {
    const operator = take(cursor);
    const right = parseTerm(cursor);
    if (right === null) return null;
    value = operator === "+" ? value + right : value - right;
  }
  return value;
}

function parseTerm(cursor: TokenCursor): number | null {
  let value = parsePower(cursor);
  while (value !== null && isOneOf(peek(cursor), "*", "/")) {
    const operator = take(cursor);
    const right = parsePower(cursor);
    if (right === null || operator === "/" && right === 0) return null;
    value = operator === "*" ? value * right : value / right;
  }
  return value;
}

function parsePower(cursor: TokenCursor): number | null {
  const base = parseUnary(cursor);
  if (base === null || peek(cursor) !== "^") return base;
  take(cursor);
  const exponent = parsePower(cursor);
  return exponent === null ? null : base ** exponent;
}

function parseUnary(cursor: TokenCursor): number | null {
  if (!isOneOf(peek(cursor), "+", "-")) return parsePrimary(cursor);
  const sign = take(cursor);
  const value = parseUnary(cursor);
  if (value === null) return null;
  return sign === "-" ? -value : value;
}

function parsePrimary(cursor: TokenCursor): number | null {
  const token = take(cursor);
  if (token === "t") return cursor.parameterValue;
  if (token === "(") return parseParenthesized(cursor);
  const value = Number(token);
  return token && Number.isFinite(value) ? value : null;
}

function parseParenthesized(cursor: TokenCursor): number | null {
  const value = parseExpression(cursor);
  return take(cursor) === ")" ? value : null;
}

function normalize(expression: string): string {
  return expression.toLowerCase().replace(/\s+/g, "").replace(/(\d|t|\))(?=t|\()/g, "$1*");
}

function peek(cursor: TokenCursor): string | undefined {
  return cursor.tokens[cursor.index];
}

function take(cursor: TokenCursor): string | undefined {
  return cursor.tokens[cursor.index++];
}

function isOneOf(value: string | undefined, first: string, second: string): boolean {
  return value === first || value === second;
}

