import { PlayerPosition } from '../enums/player-position.enum';

const POSITION_BY_NORMALIZED_TEXT: Record<string, PlayerPosition> = {
  goleiro: PlayerPosition.GOLEIRO,
  fixo: PlayerPosition.FIXO,
  'ala esquerda': PlayerPosition.ALA_ESQUERDA,
  'ala direita': PlayerPosition.ALA_DIREITA,
  pivo: PlayerPosition.PIVO,
};

/**
 * Maps free-text profile position to a PlayerPosition.
 * Trims, ignores case and accents, and treats space, "_" and "-" as the same separator.
 * Returns null when the value is empty or unrecognized.
 */
export function resolvePlayerPosition(
  value: string | null | undefined,
): PlayerPosition | null {
  if (!value || value.trim() === '') {
    return null;
  }
  return POSITION_BY_NORMALIZED_TEXT[normalizePositionText(value)] ?? null;
}

function normalizePositionText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\s_-]+/g, ' ')
    .trim();
}
