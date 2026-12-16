import { PlayerPosition } from '../enums/player-position.enum';
import { resolvePlayerPosition } from './resolve-player-position';

describe('resolvePlayerPosition', () => {
  it.each<[string, PlayerPosition]>([
    ['Pivo', PlayerPosition.PIVO],
    ['Pivô', PlayerPosition.PIVO],
    ['PIVO', PlayerPosition.PIVO],
    ['ala esquerda', PlayerPosition.ALA_ESQUERDA],
    ['ALA_ESQUERDA', PlayerPosition.ALA_ESQUERDA],
    ['ala-direita', PlayerPosition.ALA_DIREITA],
    ['Goleiro', PlayerPosition.GOLEIRO],
    ['fixo', PlayerPosition.FIXO],
  ])('resolves %s', (value, expected) => {
    expect(resolvePlayerPosition(value)).toBe(expected);
  });

  it.each([null, undefined, '', '   ', 'Meia'])(
    'returns null for %s',
    (value) => {
      expect(resolvePlayerPosition(value)).toBeNull();
    },
  );
});
