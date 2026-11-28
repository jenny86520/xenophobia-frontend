/** A lap board's URL with its filters (spec race-leaderboards 篩選); unset filters are left out. */
export function lapBoardHref(trackId: string, filter: { car?: string | null; driver?: string | null } = {}): string {
  const params = new URLSearchParams();
  if (filter.car) params.set("car", filter.car);
  if (filter.driver) params.set("driver", filter.driver);
  const query = params.toString();
  return `/games/assetto-corsa/tracks/${encodeURIComponent(trackId)}${query ? `?${query}` : ""}`;
}

/** The one value of a query parameter, or undefined. */
export function queryValue(value: string | string[] | undefined): string | undefined {
  const one = Array.isArray(value) ? value[0] : value;
  return one && one.trim() !== "" ? one : undefined;
}
