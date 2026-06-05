import { User } from '../entities/user.entity';
import { UserDefaultRole } from '../enums/user-default-role.enum';
import { mapUserToPublicDto } from './map-user-to-public.mapper';

describe('mapUserToPublicDto', () => {
  it('maps defaultRole to public user dto', () => {
    const result = mapUserToPublicDto({
      id: 'user-id',
      name: 'User',
      email: 'user@test.com',
      username: null,
      birthdate: new Date('2000-01-01T00:00:00.000Z'),
      password: 'hashed-password',
      defaultRole: UserDefaultRole.PLAYER,
      createdAt: null,
      city: 'Rio de Janeiro',
      state: null,
      about: 'Bio text',
      playerProfile: null,
      coachProfile: null,
    } as User);

    expect(result).toEqual({
      id: 'user-id',
      name: 'User',
      email: 'user@test.com',
      username: null,
      defaultRole: UserDefaultRole.PLAYER,
      birthdate: '2000-01-01',
      createdAt: null,
      city: 'Rio de Janeiro',
      state: null,
      about: 'Bio text',
    });
  });
});
