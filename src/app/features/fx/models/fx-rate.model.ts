/** One FX rate from fx-service: 1 baseCcy = rate quoteCcy. */
export interface FxRate {
  readonly baseCcy: string;
  readonly quoteCcy: string;
  /** Decimal as a string, e.g. "7.78000000". Never converted to number for maths. */
  readonly rate: string;
  /** UTC timestamp without zone, e.g. "2026-12-23T17:00:00". */
  readonly asOf: string;
}

export interface FxRateUpdateRequest {
  readonly rate: string;
}
