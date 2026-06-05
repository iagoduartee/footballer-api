import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { MatchStatus } from '../../match/enums/match-status.enum';
import { MatchPlayerStat } from '../entities/match-player-stat.entity';
import { MatchPlayerStatRepository } from './match-player-stat.repository';

@Injectable()
export class TypeOrmMatchPlayerStatRepository
  implements MatchPlayerStatRepository
{
  private readonly repository: Repository<MatchPlayerStat>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(MatchPlayerStat);
  }

  async create(stat: MatchPlayerStat): Promise<MatchPlayerStat> {
    return this.repository.save(stat);
  }

  async createMany(stats: MatchPlayerStat[]): Promise<MatchPlayerStat[]> {
    return this.repository.save(stats);
  }

  async saveMany(stats: MatchPlayerStat[]): Promise<MatchPlayerStat[]> {
    return this.repository.save(stats);
  }

  async findByMatchId(matchId: string): Promise<MatchPlayerStat[]> {
    return this.repository.find({
      where: { match: { id: matchId } },
      relations: ['match', 'player', 'team'],
    });
  }

  async findByMatchIdAndPlayerId(
    matchId: string,
    playerId: string,
  ): Promise<MatchPlayerStat | null> {
    return this.repository.findOne({
      where: {
        match: { id: matchId },
        player: { id: playerId },
      },
      relations: ['match', 'player', 'player.user', 'team'],
    });
  }

  async findByMatchIdWhereDidPlay(matchId: string): Promise<MatchPlayerStat[]> {
    return this.repository.find({
      where: {
        match: { id: matchId },
        didPlay: true,
      },
      relations: ['player', 'player.user', 'team'],
    });
  }

  async findByMatchIdWhereIsMvp(matchId: string): Promise<MatchPlayerStat | null> {
    return this.repository.findOne({
      where: {
        match: { id: matchId },
        isMvp: true,
      },
      relations: ['player', 'player.user', 'team'],
    });
  }

  async findByMatchIdAndTeamIdWhereDidPlay(
    matchId: string,
    teamId: string,
  ): Promise<MatchPlayerStat[]> {
    return this.repository.find({
      where: {
        match: { id: matchId },
        team: { id: teamId },
        didPlay: true,
      },
      relations: ['player', 'player.user', 'team'],
    });
  }

  async findRecentFinishedByPlayerIdWhereDidPlay(
    playerId: string,
    limit: number,
  ): Promise<MatchPlayerStat[]> {
    return this.buildFinishedByPlayerIdWhereDidPlayQuery(playerId)
      .take(limit)
      .getMany();
  }

  async findFinishedByPlayerIdWhereDidPlay(
    playerId: string,
  ): Promise<MatchPlayerStat[]> {
    return this.buildFinishedByPlayerIdWhereDidPlayQuery(playerId).getMany();
  }

  private buildFinishedByPlayerIdWhereDidPlayQuery(playerId: string) {
    return this.repository
      .createQueryBuilder('stat')
      .innerJoinAndSelect('stat.match', 'match')
      .innerJoinAndSelect('match.tournament', 'tournament')
      .innerJoinAndSelect('match.teamA', 'teamA')
      .innerJoinAndSelect('match.teamB', 'teamB')
      .innerJoinAndSelect('stat.team', 'team')
      .where('stat.player_id = :playerId', { playerId })
      .andWhere('stat.did_play = :didPlay', { didPlay: true })
      .andWhere('match.status = :status', { status: MatchStatus.FINISHED })
      .andWhere('match.team_a_score IS NOT NULL')
      .andWhere('match.team_b_score IS NOT NULL')
      .orderBy('match.matchDate', 'DESC');
  }
}
