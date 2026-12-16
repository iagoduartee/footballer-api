/** Column of the position weight matrix. Ala esquerda and ala direita share ALA. */
export const RatingPosition = {
  GOLEIRO: 'GOLEIRO',
  FIXO: 'FIXO',
  ALA: 'ALA',
  PIVO: 'PIVO',
} as const;

export type RatingPosition =
  (typeof RatingPosition)[keyof typeof RatingPosition];

/** Weights stored as integer tenths so the rating never sums binary floats. */
export type PositionRatingWeights = {
  readonly baseTenths: number;
  readonly goalTenths: number;
  readonly assistTenths: number;
  readonly cleanSheetTenths: number;
  readonly mvpTenths: number;
  readonly yellowTenths: number;
  readonly redTenths: number;
};

export const MIN_RATING_TENTHS = 0;
export const MAX_RATING_TENTHS = 100;

/** Initial scale from arquitetura-mvp.md section 9. Recalibrating is a one-file change. */
export const POSITION_RATING_WEIGHTS: Record<
  RatingPosition,
  PositionRatingWeights
> = {
  [RatingPosition.GOLEIRO]: {
    baseTenths: 60,
    goalTenths: 25,
    assistTenths: 12,
    cleanSheetTenths: 15,
    mvpTenths: 10,
    yellowTenths: 4,
    redTenths: 15,
  },
  [RatingPosition.FIXO]: {
    baseTenths: 60,
    goalTenths: 15,
    assistTenths: 10,
    cleanSheetTenths: 10,
    mvpTenths: 10,
    yellowTenths: 3,
    redTenths: 15,
  },
  [RatingPosition.ALA]: {
    baseTenths: 60,
    goalTenths: 10,
    assistTenths: 8,
    cleanSheetTenths: 4,
    mvpTenths: 10,
    yellowTenths: 3,
    redTenths: 15,
  },
  [RatingPosition.PIVO]: {
    baseTenths: 60,
    goalTenths: 8,
    assistTenths: 7,
    cleanSheetTenths: 0,
    mvpTenths: 10,
    yellowTenths: 3,
    redTenths: 15,
  },
};
