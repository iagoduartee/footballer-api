import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTacticalScoreToPlayerEvaluations1779741600000
  implements MigrationInterface
{
  name = 'AddTacticalScoreToPlayerEvaluations1779741600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "player_evaluations"
      ADD COLUMN "tactical_score" numeric
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "player_evaluations"
      DROP COLUMN "tactical_score"
    `);
  }
}
