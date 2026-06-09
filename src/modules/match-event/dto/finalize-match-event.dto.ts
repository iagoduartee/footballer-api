import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsUUID,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';
import { MatchEventType } from '../enums/match-event-type.enum';

export const MATCH_EVENT_MIN_MINUTE = 0;
export const MATCH_EVENT_MAX_MINUTE = 120;

export class FinalizeMatchEventDto {
  @IsEnum(MatchEventType)
  type: MatchEventType;

  @IsUUID('4')
  teamId: string;

  @IsUUID('4')
  playerId: string;

  @Type(() => Number)
  @IsInt()
  @Min(MATCH_EVENT_MIN_MINUTE)
  @Max(MATCH_EVENT_MAX_MINUTE)
  minute: number;

  @IsOptional()
  @ValidateIf((event: FinalizeMatchEventDto) => event.type === MatchEventType.GOAL)
  @IsUUID('4')
  relatedPlayerId?: string | null;
}
