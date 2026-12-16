import { PlayerPosition } from '../../player/enums/player-position.enum';
import {
  MAX_RATING_TENTHS,
  MIN_RATING_TENTHS,
  POSITION_RATING_WEIGHTS,
} from '../constants/position-rating-weights';
import { resolveRatingPosition } from './resolve-rating-position';

export type ComputeSystemRatingParams = {
  readonly didPlay: boolean;
  readonly goals: number;
  readonly assists: number;
  readonly isMvp: boolean;
  readonly yellowCards: number;
  readonly redCards: number;
  readonly position: PlayerPosition | null;
  readonly goalsConceded: number | null;
};

/** Match rating from the position matrix. Null when the player did not play. */
export function computeSystemRating(
  params: ComputeSystemRatingParams,
): number | null {
  if (!params.didPlay) {
    return null;
  }
  const weights =
    POSITION_RATING_WEIGHTS[resolveRatingPosition(params.position)];
  const noGoalsConceded = params.goalsConceded === 0;
  const rawTenths =
    weights.baseTenths +
    params.goals * weights.goalTenths +
    params.assists * weights.assistTenths +
    (noGoalsConceded ? weights.cleanSheetTenths : 0) +
    (params.isMvp ? weights.mvpTenths : 0) -
    params.yellowCards * weights.yellowTenths -
    params.redCards * weights.redTenths;
  const boundedTenths = Math.min(
    MAX_RATING_TENTHS,
    Math.max(MIN_RATING_TENTHS, rawTenths),
  );
  return boundedTenths / 10;
}
