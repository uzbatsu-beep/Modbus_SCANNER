/** Offline engineering validation; no transport, IPC or frame construction. */
import { parseIntegerDraft, type IntegerError } from "./integer.ts";

export type EngineeringError = IntegerError | "unsupported" | "space" | "order" | "overflow" | "unrepresentable" | "length";
export type Result<T> = { ok: true; value: T } | { ok: false; error: EngineeringError };
export type AddressFormat = "dec" | "hex" | "ref5" | "ref6";
export type AddressDraft = { format: AddressFormat; raw: string };
export type AddressSpace = "coils" | "discrete_inputs" | "holding_registers" | "input_registers";
export type FunctionContext = "read" | "write" | "scan" | "protocol";
export type UnitPolicy = "serial" | "mbap";
export type HexMode = "word" | "words" | "bytes";
const ok = <T>(value: T): Result<T> => ({ ok: true, value });
const fail = (error: EngineeringError): { ok: false; error: EngineeringError } => ({ ok: false, error });
export const FUNCTION_RULES = {
  1: { space: "coils", max: 2000 },
  2: { space: "discrete_inputs", max: 2000 },
  3: { space: "holding_registers", max: 125 },
  4: { space: "input_registers", max: 125 },
  5: { space: "coils", max: 1 },
  6: { space: "holding_registers", max: 1 },
  15: { space: "coils", max: 1968 },
  16: { space: "holding_registers", max: 123 },
} as const satisfies Record<number, {space: AddressSpace; max: number}>;
export type FunctionCode = keyof typeof FUNCTION_RULES;
export function functionRule(fc: number) {
  return Object.prototype.hasOwnProperty.call(FUNCTION_RULES, fc) ? FUNCTION_RULES[fc as FunctionCode] : undefined;
}
export function functionsFor(context: FunctionContext): readonly FunctionCode[] {
  switch (context) {
    case "read": case "scan": return [1, 2, 3, 4];
    case "write": return [5, 6, 16]; // actual Manual backend; FC15 is not exposed
    case "protocol": return [1, 2, 3, 4, 5, 6, 15, 16]; // offline specification fixture
  }
}
const PREFIX: Record<AddressSpace, string> = { coils: "0", discrete_inputs: "1", input_registers: "3", holding_registers: "4" };
export function parseAddress(draft: AddressDraft, fc: number): Result<number> {
  if (draft.raw === "") return fail("required");
  if (draft.format === "dec") return parseIntegerDraft(draft.raw, 0, 65535);
  if (draft.format === "hex") {
    if (!/^(?:0[xX])?[0-9a-fA-F]+$/.test(draft.raw)) return fail("syntax");
    const n = Number.parseInt(draft.raw.replace(/^0x/i, ""), 16);
    return Number.isSafeInteger(n) && n <= 65535 ? ok(n) : fail("range");
  }
  const rule = functionRule(fc);
  if (!rule) return fail("unsupported");
  const digits = draft.format === "ref5" ? 5 : 6;
  if (!/^\d+$/.test(draft.raw) || draft.raw.length !== digits) return fail("syntax");
  if (draft.raw[0] !== PREFIX[rule.space]) return fail("space");
  const offset = Number(draft.raw.slice(1));
  return offset >= 1 && offset <= 65536 ? ok(offset - 1) : fail("range");
}
export function formatAddress(value: number, format: AddressFormat, fc: number): Result<string> {
  if (!Number.isInteger(value) || value < 0 || value > 65535) return fail("range");
  if (format === "dec") return ok(String(value));
  if (format === "hex") return ok("0x" + value.toString(16).toUpperCase().padStart(4, "0"));
  const rule = functionRule(fc);
  if (!rule) return fail("unsupported");
  const digits = format === "ref5" ? 4 : 5;
  const offset = value + 1;
  if (offset >= 10 ** digits) return fail("unrepresentable");
  return ok(PREFIX[rule.space] + String(offset).padStart(digits, "0"));
}
export function changeAddressFormat(draft: AddressDraft, format: AddressFormat, fc: number): Result<AddressDraft> {
  if (format === draft.format) return ok(draft);
  // An empty draft has no numeric value to reinterpret.
  if (draft.raw === "") return ok({ format, raw: "" });
  const parsed = parseAddress(draft, fc);
  if (!parsed.ok) return parsed;
  const formatted = formatAddress(parsed.value, format, fc);
  return formatted.ok ? ok({ format, raw: formatted.value }) : formatted;
}
export function parseQuantity(raw: string, fc: number, start: number | null = null): Result<number> {
  const rule = functionRule(fc);
  if (!rule) return fail("unsupported");
  const parsed = parseIntegerDraft(raw, 1, rule.max);
  if (!parsed.ok) return parsed;
  if (start !== null && (!Number.isInteger(start) || start < 0 || start > 65535 || start + parsed.value > 65536)) return fail("overflow");
  return parsed;
}
export function parseAddressRange(from: AddressDraft, to: AddressDraft, fc: number): Result<{from: number; to: number; count: number}> {
  const a = parseAddress(from, fc), b = parseAddress(to, fc);
  if (!a.ok) return a;
  if (!b.ok) return b;
  return a.value <= b.value ? ok({from: a.value, to: b.value, count: b.value - a.value + 1}) : fail("order");
}
export function parseUnitId(raw: string, policy: UnitPolicy): Result<number> {
  return parseIntegerDraft(raw, 1, policy === "serial" ? 247 : 255);
}
export function parseUnitRange(from: string, to: string, policy: UnitPolicy): Result<{from: number; to: number; count: number}> {
  const a = parseUnitId(from, policy), b = parseUnitId(to, policy);
  if (!a.ok) return a;
  if (!b.ok) return b;
  return a.value <= b.value ? ok({from: a.value, to: b.value, count: b.value - a.value + 1}) : fail("order");
}
export function parseHex(raw: string, mode: HexMode, maxItems: number): Result<number[]> {
  if (!Number.isSafeInteger(maxItems) || maxItems < 1) throw new RangeError("Invalid HEX item limit");
  const s = raw.trim();
  if (!s) return fail("required");
  let tokens: string[];
  if (mode === "bytes") {
    if (/^[0-9a-fA-F]+$/.test(s)) {
      if (s.length % 2 !== 0) return fail("syntax");
      if (s.length / 2 > maxItems) return fail("length");
      tokens = s.match(/../g) ?? [];
    } else {
      if (!/^[0-9a-fA-F]{2}(?:\s+[0-9a-fA-F]{2})*$/.test(s)) return fail("syntax");
      tokens = s.split(/\s+/);
    }
  } else {
    // Each word is an independent unsigned uint16, optional 0x prefix.
    if (!/^(?:0x)?[0-9a-f]{1,4}(?:(?:\s+|\s*[,;]\s*)(?:0x)?[0-9a-f]{1,4})*$/i.test(s)) return fail("syntax");
    tokens = s.split(/\s*[,;]\s*|\s+/);
  }
  if (tokens.length > maxItems || (mode === "word" && tokens.length !== 1)) return fail("length");
  return ok(tokens.map(t => Number.parseInt(t, 16)));
}
export function formatHex(values: readonly number[], mode: HexMode): string {
  return values.map(n => n.toString(16).toUpperCase().padStart(mode === "bytes" ? 2 : 4, "0")).join(" ");
}
