import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, ValidateNested } from 'class-validator';
import { SubmitMatchEvaluationPlayerDto } from './submit-match-evaluation-player.dto';

export class SubmitMatchEvaluationAsCoachDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => SubmitMatchEvaluationPlayerDto)
  playerEvaluations: SubmitMatchEvaluationPlayerDto[];
}
