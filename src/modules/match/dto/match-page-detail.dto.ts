import { MatchPageDetailMatchDto } from './match-page-detail-match.dto';
import { MatchPageDetailMvpDto } from './match-page-detail-mvp.dto';
import { MatchPageDetailMyPlayerDto } from './match-page-detail-my-player.dto';
import { MatchPageDetailTeamRosterDto } from './match-page-detail-team-roster.dto';

export class MatchPageDetailDto {
  match: MatchPageDetailMatchDto;
  mvp: MatchPageDetailMvpDto | null;
  teamA: MatchPageDetailTeamRosterDto;
  teamB: MatchPageDetailTeamRosterDto;
  myPlayer: MatchPageDetailMyPlayerDto | null;
}
