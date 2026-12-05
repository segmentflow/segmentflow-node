/**
 * Placeholders for Uploaded Templates: `{{data.<path>}}`, where the path is
 * one or more identifiers joined by dots. The scan matches the API's own, so
 * a template the SDK accepts is one the upload accepts.
 */

const IDENTIFIER = "[A-Za-z_][A-Za-z0-9_]*";
const PATH = new RegExp(`^${IDENTIFIER}(?:\\.${IDENTIFIER})*$`);
const EXACT_PLACEHOLDER = new RegExp(
  `^\\{\\{data\\.(${IDENTIFIER}(?:\\.${IDENTIFIER})*)\\}\\}`,
);

export interface PlaceholderScan {
  /** Paths of the exact placeholders, in order of first appearance. */
  paths: string[];
  /** Text that starts like a placeholder but isn't exactly one. */
  broken: string[];
}

export function isPlaceholderPath(value: string): boolean {
  return PATH.test(value);
}

export function placeholder(path: string): string {
  return `{{data.${path}}}`;
}

/** The text after `{{` names `data`, ignoring spaces, braces and case. */
function namesData(value: string, from: number): boolean {
  let index = from;
  while (index < value.length && /[\s{]/.test(value[index]!)) index += 1;
  return value.slice(index, index + 4).toLowerCase() === "data";
}

function brokenExcerpt(value: string, start: number): string {
  const close = value.indexOf("}}", start + 2);
  const end =
    close !== -1 && close - start <= 80
      ? close + 2
      : Math.min(start + 40, value.length);
  return value.slice(start, value[end] === "}" ? end + 1 : end);
}

/**
 * Every exact placeholder in `value`, and every broken one: `{{` followed by
 * `data` in any letter case or spacing that isn't exactly `{{data.<path>}}`.
 */
export function scanPlaceholders(value: string): PlaceholderScan {
  const paths: string[] = [];
  const broken: string[] = [];
  let index = value.indexOf("{{");
  while (index !== -1) {
    if (!namesData(value, index + 2)) {
      index = value.indexOf("{{", index + 1);
      continue;
    }
    const exact = EXACT_PLACEHOLDER.exec(value.slice(index));
    const end = exact ? index + exact[0].length : -1;
    if (exact && value[index - 1] !== "{" && value[end] !== "}") {
      if (!paths.includes(exact[1]!)) paths.push(exact[1]!);
      index = value.indexOf("{{", end);
      continue;
    }
    const excerpt = brokenExcerpt(value, index);
    broken.push(excerpt);
    index = value.indexOf("{{", index + excerpt.length);
  }
  return { paths, broken };
}

/** `{{ DATA.FirstName }}` → `data.firstname`: the path-like start, lower-cased. */
function pathLike(value: string): string {
  return (/^[\s{]*([A-Za-z0-9_.]*)/.exec(value)?.[1] ?? "").toLowerCase();
}

/**
 * The variable a broken placeholder most likely came from: the one whose
 * path it equals ignoring case and spacing (`toUpperCase()`), or the only one
 * it is the start of (`slice()`).
 */
export function variableForBroken(
  broken: string,
  names: readonly string[],
): string | undefined {
  const found = pathLike(broken);
  const exact = names.find((name) => `data.${name}`.toLowerCase() === found);
  if (exact) return exact;
  if (found.length <= "data.".length) return undefined;
  const candidates = names.filter((name) =>
    `data.${name}`.toLowerCase().startsWith(found),
  );
  return candidates.length === 1 ? candidates[0] : undefined;
}

/** `{{data.<path>}}` percent-encoded, as `encodeURIComponent` writes it. */
export function containsEncodedPlaceholder(value: string, path: string): boolean {
  return value
    .toLowerCase()
    .includes(encodeURIComponent(placeholder(path)).toLowerCase());
}
