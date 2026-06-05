import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { normalizeOptionalText } from '../utils/query-param-normalizers';
import { PlayerDiscoverFiltersQueryDto } from './player-discover-filters-query.dto';

export class DiscoverPlayerProfilesQueryDto extends PlayerDiscoverFiltersQueryDto {
  @Transform(({ value }) => normalizeOptionalText(value))
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  q?: string;
}
