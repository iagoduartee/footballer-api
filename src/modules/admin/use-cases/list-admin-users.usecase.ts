import { Injectable } from '@nestjs/common';
import { UserRepository } from '../../user/repositories/user.repository';
import { ListAdminQueryDto } from '../dto/list-admin-query.dto';
import { PaginatedAdminUsersDto } from '../dto/paginated-admin-users.dto';
import { mapUserListRowToAdminUserListItemDto } from '../mappers/map-user-list-row-to-admin-user-list-item.mapper';

@Injectable()
export class ListAdminUsersUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(query: ListAdminQueryDto): Promise<PaginatedAdminUsersDto> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const result = await this.userRepository.listPaginated(page, limit, query.q);

    const dto = new PaginatedAdminUsersDto();
    dto.items = result.items.map(mapUserListRowToAdminUserListItemDto);
    dto.total = result.total;
    dto.page = page;
    dto.limit = limit;
    return dto;
  }
}
