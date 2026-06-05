import { PlayerPosition } from '../enums/player-position.enum';

const LABEL_BY_POSITION: Record<PlayerPosition, string> = {
  [PlayerPosition.GOLEIRO]: 'Goleiro',
  [PlayerPosition.FIXO]: 'Fixo',
  [PlayerPosition.ALA_ESQUERDA]: 'Ala Esquerda',
  [PlayerPosition.ALA_DIREITA]: 'Ala Direita',
  [PlayerPosition.PIVO]: 'Pivo',
};

/** Returns the canonical label stored in `player_profiles.position`. */
export function toPlayerPositionLabel(position: PlayerPosition): string {
  return LABEL_BY_POSITION[position];
}

/** Maps a stored or user-facing label to the enum, or null if unknown. */
export function fromPlayerPositionLabel(label: string): PlayerPosition | null {
  const normalized = label.trim().toLowerCase();
  const entries = Object.entries(LABEL_BY_POSITION) as [PlayerPosition, string][];
  for (const [position, canonical] of entries) {
    if (canonical.toLowerCase() === normalized) {
      return position;
    }
  }
  return null;
}
