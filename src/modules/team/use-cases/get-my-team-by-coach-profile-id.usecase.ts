import { Injectable, NotFoundException } from '@nestjs/common';
import { TeamDetailWithPlayersDto } from '../dto/team-detail-with-players.dto';
import { TeamRepository } from '../repositories/team.repository';
import { GetTeamWithRosterUseCase } from './get-team-with-roster.usecase';

@Injectable()
export class GetMyTeamByCoachProfileIdUseCase {
  constructor(
    private readonly teamRepository: TeamRepository,
    private readonly getTeamWithRosterUseCase: GetTeamWithRosterUseCase,
  ) {}

  async execute(coachProfileId: string): Promise<TeamDetailWithPlayersDto> {
    const team = await this.teamRepository.findByCoachId(coachProfileId);

    if (!team) {
      throw new NotFoundException('No team found for this coach');
    }

    return this.getTeamWithRosterUseCase.execute(team.id);
  }
}
