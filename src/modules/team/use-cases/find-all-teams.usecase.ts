import { Injectable } from '@nestjs/common';
import { TeamDetailDto } from '../dto/team-detail.dto';
import { mapTeamToDetailDto } from '../mappers/map-team-to-detail.mapper';
import { TeamRepository } from '../repositories/team.repository';

@Injectable()
export class FindAllTeamsUseCase {
  constructor(private readonly teamRepository: TeamRepository) {}

  async execute(): Promise<TeamDetailDto[]> {
    const teams = await this.teamRepository.findAll();

    return teams.map((team) => mapTeamToDetailDto(team));
  }
}
