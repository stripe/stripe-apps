import type {
  ListPageFilter,
  ListPageNumberFilter,
} from "@stripe/ui-extension-sdk/ui";

/** Whether `value` is one of the keys of a `select` filter's `options`. */
export function isOption<T extends string>(
  options: Record<T, string>,
  value: unknown,
): value is T {
  return typeof value === "string" && Object.hasOwn(options, value);
}

/** The applied value of the filter for `column`, if any. */
export function getFilterValue(filters: ListPageFilter[], column: string) {
  return filters.find((filter) => filter.column === column)?.value;
}

/** The `number` filter for `column`, if it has a value applied. */
export function getActiveNumberFilter(
  filters: ListPageFilter[],
  column: string,
): ListPageNumberFilter | undefined {
  const filter = filters.find(
    (f): f is ListPageNumberFilter =>
      f.column === column && f.type === "number",
  );
  return filter?.value === undefined ? undefined : filter;
}

/** Applies a `ListPage` `number` filter (equals by default) to a value. */
export function matchesNumberFilter(
  value: number,
  filter: ListPageNumberFilter | undefined,
): boolean {
  if (filter?.value === undefined) return true;

  if (filter.operation === "between") {
    const [min, max] = filter.value;
    return value >= min && value <= max;
  }
  switch (filter.operation) {
    case "greaterThan":
      return value > filter.value;
    case "lessThan":
      return value < filter.value;
    default:
      return value === filter.value;
  }
}

/**
 * `ListPage` doesn't slice data, so pass it only the current page. Pages are
 * 1-indexed, and an out-of-range page is clamped to the last one.
 */
export function paginate<T>(
  items: readonly T[],
  currentPage: number,
  pageSize: number,
): { items: T[]; totalItems: number } {
  const lastPage = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Math.min(Math.max(1, currentPage), lastPage);
  const offset = (page - 1) * pageSize;
  return {
    items: items.slice(offset, offset + pageSize),
    totalItems: items.length,
  };
}

/** Case-insensitive "contains" match against any of the given fields. */
export function matchesSearch(
  query: string,
  fields: readonly string[],
): boolean {
  const needle = query.trim().toLowerCase();
  return (
    !needle || fields.some((field) => field.toLowerCase().includes(needle))
  );
}
