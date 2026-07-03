import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CompetitionOrganizerRepository } from '../../competition-organizer/repositories/competition-organizer.repository';
import { RegistrationStatus } from '../../team-registration/enums/registration-status.enum';
import { TeamRegistrationRepository } from '../../team-registration/repositories/team-registration.repository';
import { TeamRepository } from '../../team/repositories/team.repository';
import { TournamentRepository } from '../../tournament/repositories/tournament.repository';
import { assertTournamentAllowsMatchScheduling } from '../../tournament/utils/tournament-lifecycle.util';
import { TournamentType } from '../../tournament/enums/tournament-type.enum';
import { CreateTournamentMatchDto } from '../dto/create-tournament-match.dto';
import { MatchDetailDto } from '../dto/match-detail.dto';
import { Match } from '../entities/match.entity';
import { MatchStatus } from '../enums/match-status.enum';
import { mapMatchToDetailDto } from '../mappers/map-match-to-detail.mapper';
import { MatchRepository } from '../repositories/match.repository';

@Injectable()
export class CreateTournamentMatchAsOrganizerUseCase {
  constructor(
    private readonly competitionOrganizerRepository: CompetitionOrganizerRepository,
    private readonly tournamentRepository: TournamentRepository,
    private readonly teamRepository: TeamRepository,
    private readonly teamRegistrationRepository: TeamRegistrationRepository,
    private readonly matchRepository: MatchRepository,
  ) {}

  async executeByUserId(
    userId: string,
    tournamentId: string,
    input: CreateTournamentMatchDto,
  ): Promise<MatchDetailDto> {
    const organizer =
      await this.competitionOrganizerRepository.findByOwnerUserId(userId);
    if (!organizer) {
      throw new NotFoundException('Competition organizer not found');
    }
    const tournament = await this.tournamentRepository.findById(tournamentId);
    if (!tournament) {
      throw new NotFoundException('Tournament not found');
    }
    if (tournament.organizer.id !== organizer.id) {
      throw new ForbiddenException(
        'You can only schedule matches for your own tournaments',
      );
    }
    assertTournamentAllowsMatchScheduling(tournament.status);
    if (tournament.type === TournamentType.LEAGUE) {
      throw new BadRequestException(
        'League tournaments generate fixtures automatically. Schedule existing matches instead.',
      );
    }
    if (input.teamAId === input.teamBId) {
      throw new BadRequestException('teamAId and teamBId must be different');
    }
    const teamA = await this.teamRepository.findById(input.teamAId);
    if (!teamA) {
      throw new NotFoundException('Team A not found');
    }
    const teamB = await this.teamRepository.findById(input.teamBId);
    if (!teamB) {
      throw new NotFoundException('Team B not found');
    }
    await this.assertTeamApprovedInTournament(input.teamAId, tournamentId);
    await this.assertTeamApprovedInTournament(input.teamBId, tournamentId);
    const match = new Match();
    match.tournament = tournament;
    match.teamA = teamA;
    match.teamB = teamB;
    match.matchDate = input.matchDate ? new Date(input.matchDate) : null;
    match.location = input.location?.trim() ? input.location.trim() : null;
    match.teamAScore = null;
    match.teamBScore = null;
    match.status = MatchStatus.CREATED;
    const saved = await this.matchRepository.create(match);
    return mapMatchToDetailDto(saved);
  }

  private async assertTeamApprovedInTournament(
    teamId: string,
    tournamentId: string,
  ): Promise<void> {
    const registration =
      await this.teamRegistrationRepository.findByTeamIdAndTournamentId(
        teamId,
        tournamentId,
      );
    if (!registration || registration.status !== RegistrationStatus.APPROVED) {
      throw new BadRequestException(
        'Both teams must be approved participants in this tournament',
      );
    }
  }
}
