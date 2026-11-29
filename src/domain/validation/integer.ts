/** Strict decimal draft validation. No coercion, rounding or partial parsing. */
export type IntegerError = "required" | "syntax" | "range";
export type IntegerResult = { ok: true; value: number } | { ok: false; error: IntegerError };
export function parseIntegerDraft(raw: string, min: number, max: number): IntegerResult {
  if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max) || min > max) {
    throw new RangeError("Invalid integer bounds");
  }
  if (raw === "") return { ok: false, error: "required" };
  if (!/^-?\d+$/.test(raw)) return { ok: false, error: "syntax" };
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < min || value > max) return { ok: false, error: "range" };
  return { ok: true, value: value === 0 ? 0 : value };
}
