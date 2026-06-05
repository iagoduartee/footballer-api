import { PlayerPosition } from '../enums/player-position.enum';
import {
  fromPlayerPositionLabel,
  toPlayerPositionLabel,
} from './player-position-label';

describe('player-position-label', () => {
  it('maps each enum value to the canonical label', () => {
    expect(toPlayerPositionLabel(PlayerPosition.GOLEIRO)).toBe('Goleiro');
    expect(toPlayerPositionLabel(PlayerPosition.FIXO)).toBe('Fixo');
    expect(toPlayerPositionLabel(PlayerPosition.ALA_ESQUERDA)).toBe(
      'Ala Esquerda',
    );
    expect(toPlayerPositionLabel(PlayerPosition.ALA_DIREITA)).toBe(
      'Ala Direita',
    );
    expect(toPlayerPositionLabel(PlayerPosition.PIVO)).toBe('Pivo');
  });

  it('parses canonical labels case-insensitively', () => {
    expect(fromPlayerPositionLabel('goleiro')).toBe(PlayerPosition.GOLEIRO);
    expect(fromPlayerPositionLabel('Ala Esquerda')).toBe(
      PlayerPosition.ALA_ESQUERDA,
    );
    expect(fromPlayerPositionLabel('Pivo')).toBe(PlayerPosition.PIVO);
  });

  it('returns null for unknown labels', () => {
    expect(fromPlayerPositionLabel('FW')).toBeNull();
  });
});
