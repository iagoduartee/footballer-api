import { Match } from '../../match/entities/match.entity';
import { MatchPlayerStat } from '../../match-player-stats/entities/match-player-stat.entity';
import { PlayerHomeRecentMatchOpponentDto } from '../../player/dto/player-home-recent-match-opponent.dto';
import { PlayerHomeRecentMatchTournamentDto } from '../../player/dto/player-home-recent-match-tournament.dto';
import { CoachProfileMatchHistoryItemDto } from '../dto/coach-profile-match-history-item.dto';
import { CoachProfileMatchHistoryMvpPlayerDto } from '../dto/coach-profile-match-history-mvp-player.dto';
import { resolveCoachMatchContext } from '../utils/resolve-coach-match-context';

export function mapMatchToCoachProfileMatchHistoryItemDto(
  match: Match,
  coachProfileId: string,
  mvpStat: MatchPlayerStat | null,
): CoachProfileMatchHistoryItemDto {
  const context = resolveCoachMatchContext(match, coachProfileId);
  const opponent = new PlayerHomeRecentMatchOpponentDto();
  opponent.id = context.opponent.id;
  opponent.name = context.opponent.name;
  const tournament = new PlayerHomeRecentMatchTournamentDto();
  tournament.id = match.tournament.id;
  tournament.name = match.tournament.name;
  const dto = new CoachProfileMatchHistoryItemDto();
  dto.matchId = match.id;
  dto.matchDate = match.matchDate ? match.matchDate.toISOString() : null;
  dto.opponent = opponent;
  dto.tournament = tournament;
  dto.result = context.result;
  dto.coachTeamScore = context.coachTeamScore;
  dto.opponentScore = context.opponentScore;
  dto.mvpPlayer = resolveMvpPlayer(mvpStat, context.coachTeam.id);
  return dto;
}

function resolveMvpPlayer(
  mvpStat: MatchPlayerStat | null,
  coachTeamId: string,
): CoachProfileMatchHistoryMvpPlayerDto | null {
  if (!mvpStat || mvpStat.team.id !== coachTeamId) {
    return null;
  }
  const dto = new CoachProfileMatchHistoryMvpPlayerDto();
  dto.id = mvpStat.player.id;
  dto.name = mvpStat.player.user.name;
  return dto;
}
