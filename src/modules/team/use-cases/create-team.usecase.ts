import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CoachProfileRepository } from '../../coach/repositories/coach-profile.repository';
import { UserRepository } from '../../user/repositories/user.repository';
import { CreateTeamDto } from '../dto/create-team.dto';
import { TeamCreatedDto } from '../dto/team-created.dto';
import { Team } from '../entities/team.entity';
import { mapTeamToCreatedDto } from '../mappers/map-team-to-created.mapper';
import { TeamRepository } from '../repositories/team.repository';

@Injectable()
export class CreateTeamUseCase {
  constructor(
    private readonly teamRepository: TeamRepository,
    private readonly coachProfileRepository: CoachProfileRepository,
    private readonly userRepository: UserRepository,
  ) {}

  async execute(input: CreateTeamDto): Promise<TeamCreatedDto> {
    const existingTeam = await this.teamRepository.findByCoachId(input.coachId);

    if (existingTeam) {
      throw new BadRequestException('Coach already has a team');
    }

    const coachProfile = await this.coachProfileRepository.findById(
      input.coachId,
    );

    if (!coachProfile) {
      throw new NotFoundException('Coach profile not found');
    }

    const owner = await this.userRepository.findById(input.ownerUserId);

    if (!owner) {
      throw new NotFoundException('User not found');
    }

    const team = new Team();
    team.name = input.name;
    team.coach = coachProfile;
    team.owner = owner;

    const saved = await this.teamRepository.create(team);

    return mapTeamToCreatedDto(saved);
  }
}
