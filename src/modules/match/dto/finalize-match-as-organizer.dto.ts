import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsOptional,
  Min,
  ValidateNested,
} from 'class-validator';
import { FinalizeMatchEventDto } from '../../match-event/dto/finalize-match-event.dto';
import { FinalizeMatchPlayerStatDto } from './finalize-match-player-stat.dto';

export class FinalizeMatchAsOrganizerDto {
  @Type(() => Number)
  @IsInt()
  @Min(0)
  teamAScore: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  teamBScore: number;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => FinalizeMatchPlayerStatDto)
  playerStats: FinalizeMatchPlayerStatDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FinalizeMatchEventDto)
  events?: FinalizeMatchEventDto[];
}
