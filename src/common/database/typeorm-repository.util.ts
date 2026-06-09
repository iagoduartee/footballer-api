import {
  DataSource,
  EntityManager,
  EntityTarget,
  ObjectLiteral,
  Repository,
} from 'typeorm';
import { RepositoryOptions } from './repository-options';

export function resolveEntityManager(
  dataSource: DataSource,
  options?: RepositoryOptions,
): EntityManager {
  return options?.manager ?? dataSource.manager;
}

export function getTypeOrmRepository<Entity extends ObjectLiteral>(
  dataSource: DataSource,
  entity: EntityTarget<Entity>,
  options?: RepositoryOptions,
): Repository<Entity> {
  return resolveEntityManager(dataSource, options).getRepository(entity);
}
