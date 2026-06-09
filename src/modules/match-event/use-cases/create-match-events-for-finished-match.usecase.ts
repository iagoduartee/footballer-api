import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MatchStatus } from '../../match/enums/match-status.enum';
import { MatchRepository } from '../../match/repositories/match.repository';
import { FinalizeMatchPersistenceOptions } from '../../match/types/finalize-match-persistence-options';
import { PlayerProfile } from '../../player/entities/player-profile.entity';
import { Team } from '../../team/entities/team.entity';
import { FinalizeMatchEventDto } from '../dto/finalize-match-event.dto';
import { MatchEvent } from '../entities/match-event.entity';
import { MatchEventRepository } from '../repositories/match-event.repository';
import { matchesFinalizeMatchEventsPayload } from '../utils/matches-finalize-match-events-payload';

@Injectable()
export class CreateMatchEventsForFinishedMatchUseCase {
  constructor(
    private readonly matchRepository: MatchRepository,
    private readonly matchEventRepository: MatchEventRepository,
  ) {}

  async execute(
    matchId: string,
    eventInputs: FinalizeMatchEventDto[] = [],
    options?: FinalizeMatchPersistenceOptions,
  ): Promise<MatchEvent[]> {
    const match = await this.matchRepository.findById(matchId, options);
    if (!match) {
      throw new NotFoundException('Match not found');
    }
    if (match.status !== MatchStatus.FINISHED) {
      throw new ConflictException(
        'Match events can only be created for finished matches',
      );
    }
    const existingEvents = await this.matchEventRepository.findByMatchId(
      matchId,
      options,
    );
    if (existingEvents.length > 0) {
      if (matchesFinalizeMatchEventsPayload(existingEvents, eventInputs)) {
        return existingEvents;
      }
      throw new ConflictException(
        'Match was already finalized with different events',
      );
    }
    if (eventInputs.length === 0) {
      return [];
    }
    const events = eventInputs.map((input) => this.mapInputToEvent(matchId, input));
    return this.matchEventRepository.createMany(events, options);
  }

  private mapInputToEvent(
    matchId: string,
    input: FinalizeMatchEventDto,
  ): MatchEvent {
    const event = new MatchEvent();
    event.match = { id: matchId } as MatchEvent['match'];
    event.team = { id: input.teamId } as Team;
    event.player = { id: input.playerId } as PlayerProfile;
    event.type = input.type;
    event.minute = input.minute;
    event.relatedPlayer = input.relatedPlayerId
      ? ({ id: input.relatedPlayerId } as PlayerProfile)
      : null;
    return event;
  }
}
