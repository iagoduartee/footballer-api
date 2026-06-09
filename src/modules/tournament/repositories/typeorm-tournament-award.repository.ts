import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { TournamentAward } from '../entities/tournament-award.entity';
import { TournamentAwardType } from '../enums/tournament-award-type.enum';
import { TournamentAwardRepository } from './tournament-award.repository';

@Injectable()
export class TypeOrmTournamentAwardRepository implements TournamentAwardRepository {
  private readonly repository: Repository<TournamentAward>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(TournamentAward);
  }

  async createMany(awards: TournamentAward[]): Promise<TournamentAward[]> {
    if (awards.length === 0) {
      return [];
    }
    return this.repository.save(awards);
  }

  async findByTournamentId(tournamentId: string): Promise<TournamentAward[]> {
    return this.repository.find({
      where: { tournament: { id: tournamentId } },
      relations: ['player', 'player.user', 'tournament'],
      order: { createdAt: 'ASC' },
    });
  }

  async findByPlayerId(playerId: string): Promise<TournamentAward[]> {
    return this.repository.find({
      where: { player: { id: playerId } },
      relations: ['player', 'player.user', 'tournament'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByTournamentIdAndType(
    tournamentId: string,
    type: TournamentAwardType,
  ): Promise<TournamentAward | null> {
    return this.repository.findOne({
      where: {
        tournament: { id: tournamentId },
        type,
      },
      relations: ['player', 'player.user', 'tournament'],
    });
  }
}
