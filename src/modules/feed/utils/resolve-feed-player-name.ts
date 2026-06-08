import { PlayerProfile } from '../../player/entities/player-profile.entity';

export function resolveFeedPlayerName(player: PlayerProfile): string {
  return player.user?.name ?? 'Jogador';
}
