import { PlayerPosition } from '../../player/enums/player-position.enum';
import {
  computeSystemRating,
  ComputeSystemRatingParams,
} from './compute-system-rating';

describe('computeSystemRating', () => {
  it.each<[string, ComputeSystemRatingParams, number | null]>([
    [
      'pivot who only played',
      sheet({ position: PlayerPosition.PIVO, goalsConceded: 2 }),
      6.0,
    ],
    [
      'pivot with two goals and one assist',
      sheet({
        position: PlayerPosition.PIVO,
        goals: 2,
        assists: 1,
        goalsConceded: 1,
      }),
      8.3,
    ],
    [
      'pivot with a red card and a clean sheet',
      sheet({
        position: PlayerPosition.PIVO,
        redCards: 1,
        goalsConceded: 0,
      }),
      4.5,
    ],
    [
      'goalkeeper mvp on a clean sheet',
      sheet({
        position: PlayerPosition.GOLEIRO,
        isMvp: true,
        goalsConceded: 0,
      }),
      8.5,
    ],
    [
      'goalkeeper with a yellow card',
      sheet({
        position: PlayerPosition.GOLEIRO,
        yellowCards: 1,
        goalsConceded: 3,
      }),
      5.6,
    ],
    [
      'goalkeeper clamped at 10',
      sheet({
        position: PlayerPosition.GOLEIRO,
        goals: 1,
        assists: 1,
        isMvp: true,
        goalsConceded: 0,
      }),
      10.0,
    ],
    [
      'fixo with a yellow card and a clean sheet',
      sheet({
        position: PlayerPosition.FIXO,
        yellowCards: 1,
        goalsConceded: 0,
      }),
      6.7,
    ],
    [
      'ala esquerda with goal, assist and yellow card',
      sheet({
        position: PlayerPosition.ALA_ESQUERDA,
        goals: 1,
        assists: 1,
        yellowCards: 1,
        goalsConceded: 2,
      }),
      7.5,
    ],
    [
      'ala direita with the same sheet as ala esquerda',
      sheet({
        position: PlayerPosition.ALA_DIREITA,
        goals: 1,
        assists: 1,
        yellowCards: 1,
        goalsConceded: 2,
      }),
      7.5,
    ],
    [
      'ala who only played on a clean sheet',
      sheet({ position: PlayerPosition.ALA_ESQUERDA, goalsConceded: 0 }),
      6.4,
    ],
    [
      'pivot with three goals and a clean sheet',
      sheet({ position: PlayerPosition.PIVO, goals: 3, goalsConceded: 0 }),
      8.4,
    ],
    [
      'missing position uses the ala column',
      sheet({ position: null, goals: 1, goalsConceded: 0 }),
      7.4,
    ],
    [
      'player who did not play',
      sheet({
        position: PlayerPosition.GOLEIRO,
        didPlay: false,
        goalsConceded: 0,
      }),
      null,
    ],
  ])('%s', (_label, params, expected) => {
    expect(computeSystemRating(params)).toBe(expected);
  });

  it('does not grant the clean sheet bonus when the opponent score is unknown', () => {
    expect(
      computeSystemRating(
        sheet({ position: PlayerPosition.ALA_ESQUERDA, goalsConceded: null }),
      ),
    ).toBe(6.0);
  });

  it('does not drop below 0', () => {
    expect(
      computeSystemRating(
        sheet({
          position: PlayerPosition.GOLEIRO,
          redCards: 5,
          goalsConceded: 1,
        }),
      ),
    ).toBe(0);
  });
});

function sheet(
  overrides: Partial<ComputeSystemRatingParams>,
): ComputeSystemRatingParams {
  return {
    didPlay: true,
    goals: 0,
    assists: 0,
    isMvp: false,
    yellowCards: 0,
    redCards: 0,
    position: null,
    goalsConceded: null,
    ...overrides,
  };
}
