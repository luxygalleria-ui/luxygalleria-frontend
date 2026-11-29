/** The server's per-line limit (MAX_QTY_PER_LINE in luxy-backend). */
export const MAX_QTY_PER_LINE = 100;

/** Most units one cart line may hold: its known stock (unknown = not limited here; the server re-checks) and the per-line limit. */
export const lineMax = (stock?: number) =>
  Math.min(typeof stock === "number" && Number.isFinite(stock) ? Math.max(0, Math.floor(stock)) : MAX_QTY_PER_LINE, MAX_QTY_PER_LINE);

/** How many of `requested` units can be added to a line already holding `have`, never past lineMax(stock). */
export const addableQty = (have: number, requested: number, stock?: number) => Math.max(0, Math.min(requested, lineMax(stock) - have));
