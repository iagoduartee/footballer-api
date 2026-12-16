import { PlayerPosition } from '../../player/enums/player-position.enum';
import { RatingPosition } from '../constants/position-rating-weights';

/** Maps a profile position to a matrix column. Missing or wing positions use Ala. */
export function resolveRatingPosition(
  position: PlayerPosition | null,
): RatingPosition {
  if (position === PlayerPosition.GOLEIRO) {
    return RatingPosition.GOLEIRO;
  }
  if (position === PlayerPosition.FIXO) {
    return RatingPosition.FIXO;
  }
  if (position === PlayerPosition.PIVO) {
    return RatingPosition.PIVO;
  }
  return RatingPosition.ALA;
}
