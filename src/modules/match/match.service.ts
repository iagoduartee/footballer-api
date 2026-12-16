import { Injectable } from '@nestjs/common';
import { CreateTournamentMatchDto } from './dto/create-tournament-match.dto';
import { FinalizeMatchAsOrganizerDto } from './dto/finalize-match-as-organizer.dto';
import { MatchFinalizationContextDto } from './dto/match-finalization-context.dto';
import { MatchDetailDto } from './dto/match-detail.dto';
import { MatchPageDetailDto } from './dto/match-page-detail.dto';
import { UpdateMatchScheduleDto } from './dto/update-match-schedule.dto';
import { CancelMatchAsOrganizerUseCase } from './use-cases/cancel-match-as-organizer.usecase';
import { CreateTournamentMatchAsOrganizerUseCase } from './use-cases/create-tournament-match-as-organizer.usecase';
import { FinalizeMatchAsOrganizerUseCase } from './use-cases/finalize-match-as-organizer.usecase';
import { FindMatchByIdUseCase } from './use-cases/find-match-by-id.usecase';
import { GetMatchFinalizationContextAsOrganizerUseCase } from './use-cases/get-match-finalization-context-as-organizer.usecase';
import { GetMatchPageDetailUseCase } from './use-cases/get-match-page-detail.usecase';
import { TeamMatchesDto } from './dto/team-matches.dto';
import { GetTeamMatchesUseCase } from './use-cases/get-team-matches.usecase';
import { UpdateMatchScheduleAsOrganizerUseCase } from './use-cases/update-match-schedule-as-organizer.usecase';

@Injectable()
export class MatchService {
  constructor(
    private readonly findMatchByIdUseCase: FindMatchByIdUseCase,
    private readonly createTournamentMatchAsOrganizerUseCase: CreateTournamentMatchAsOrganizerUseCase,
    private readonly getMatchFinalizationContextAsOrganizerUseCase: GetMatchFinalizationContextAsOrganizerUseCase,
    private readonly finalizeMatchAsOrganizerUseCase: FinalizeMatchAsOrganizerUseCase,
    private readonly cancelMatchAsOrganizerUseCase: CancelMatchAsOrganizerUseCase,
    private readonly updateMatchScheduleAsOrganizerUseCase: UpdateMatchScheduleAsOrganizerUseCase,
    private readonly getMatchPageDetailUseCase: GetMatchPageDetailUseCase,
    private readonly getTeamMatchesUseCase: GetTeamMatchesUseCase,
  ) {}

  async getTeamMatches(teamId: string): Promise<TeamMatchesDto> {
    return this.getTeamMatchesUseCase.execute(teamId);
  }

  async getPageDetail(
    id: string,
    userId?: string,
  ): Promise<MatchPageDetailDto> {
    return this.getMatchPageDetailUseCase.execute(id, userId);
  }

  async findById(id: string): Promise<MatchDetailDto> {
    return this.findMatchByIdUseCase.execute(id);
  }

  async scheduleTournamentMatchAsOrganizer(
    userId: string,
    tournamentId: string,
    input: CreateTournamentMatchDto,
  ): Promise<MatchDetailDto> {
    return this.createTournamentMatchAsOrganizerUseCase.executeByUserId(
      userId,
      tournamentId,
      input,
    );
  }

  async getFinalizationContextAsOrganizer(
    userId: string,
    matchId: string,
  ): Promise<MatchFinalizationContextDto> {
    return this.getMatchFinalizationContextAsOrganizerUseCase.executeByUserId(
      userId,
      matchId,
    );
  }

  async finalizeAsOrganizer(
    userId: string,
    matchId: string,
    input: FinalizeMatchAsOrganizerDto,
  ): Promise<MatchDetailDto> {
    return this.finalizeMatchAsOrganizerUseCase.executeByUserId(
      userId,
      matchId,
      input,
    );
  }

  async cancelAsOrganizer(userId: string, matchId: string): Promise<MatchDetailDto> {
    return this.cancelMatchAsOrganizerUseCase.executeByUserId(userId, matchId);
  }

  async updateScheduleAsOrganizer(
    userId: string,
    matchId: string,
    input: UpdateMatchScheduleDto,
  ): Promise<MatchDetailDto> {
    return this.updateMatchScheduleAsOrganizerUseCase.executeByUserId(
      userId,
      matchId,
      input,
    );
  }
}
