export const UNIT_VECTOR_EXPRESSION = {
  termPattern: /([+-]?)(?:(\d+(?:\.\d+)?|\.\d+))?([ijk])/g,
  validCharactersPattern: /^[+\-\d.ijk]+$/,
} as const;

export const UNIT_VECTOR_EXPRESSION_ERROR = "Invalid unit-vector expression.";

