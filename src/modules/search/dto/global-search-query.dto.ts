import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { PlayerDiscoverFiltersQueryDto } from '../../player/dto/player-discover-filters-query.dto';
import { normalizeOptionalText } from '../../player/utils/query-param-normalizers';

export class GlobalSearchQueryDto extends PlayerDiscoverFiltersQueryDto {
  @Transform(({ value }) => normalizeOptionalText(value))
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  q?: string;
}
