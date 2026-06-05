import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  Min,
  ValidateNested,
} from 'class-validator';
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
}
