import { Type } from 'class-transformer';
import { IsInt, IsUUID, Max, Min } from 'class-validator';

export class SubmitMatchEvaluationPlayerDto {
  @IsUUID('4')
  playerId: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  tacticalScore: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  technicalScore: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  physicalScore: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  teamplayScore: number;
}
