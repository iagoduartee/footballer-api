import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserDefaultRole } from '../../user/enums/user-default-role.enum';
import { UserRepository } from '../../user/repositories/user.repository';
import { CompetitionOrganizerDetailDto } from '../dto/competition-organizer-detail.dto';
import { CreateCompetitionOrganizerDto } from '../dto/create-competition-organizer.dto';
import { CompetitionOrganizer } from '../entities/competition-organizer.entity';
import { mapCompetitionOrganizerToDetailDto } from '../mappers/map-competition-organizer-to-detail.mapper';
import { CompetitionOrganizerRepository } from '../repositories/competition-organizer.repository';

@Injectable()
export class CreateCompetitionOrganizerUseCase {
  constructor(
    private readonly competitionOrganizerRepository: CompetitionOrganizerRepository,
    private readonly userRepository: UserRepository,
  ) {}

  async execute(
    ownerUserId: string,
    input: CreateCompetitionOrganizerDto,
  ): Promise<CompetitionOrganizerDetailDto> {
    const existingOrganizer =
      await this.competitionOrganizerRepository.findByOwnerUserId(ownerUserId);

    if (existingOrganizer) {
      throw new BadRequestException('User already has a competition organizer');
    }

    let owner = await this.userRepository.findById(ownerUserId);

    if (!owner) {
      throw new NotFoundException('User not found');
    }

    owner =
      (await this.userRepository.setDefaultRoleIfMissing(
        owner.id,
        UserDefaultRole.COMPETITION_ORGANIZER,
      )) ?? owner;

    const organizer = new CompetitionOrganizer();
    organizer.name = input.name;
    organizer.owner = owner;

    const saved = await this.competitionOrganizerRepository.create(organizer);

    return mapCompetitionOrganizerToDetailDto(saved);
  }
}
