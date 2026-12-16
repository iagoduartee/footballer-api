import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPositionToMatchPlayerStats1779757000000 implements MigrationInterface {
  name = 'AddPositionToMatchPlayerStats1779757000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "match_player_stats"
      ADD COLUMN "position" text NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "match_player_stats"
      DROP COLUMN "position"
    `);
  }
}
