import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddOrganizerDashboardFields1779738000000 implements MigrationInterface {
  name = 'AddOrganizerDashboardFields1779738000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "tournaments" ADD COLUMN "is_active" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_tournaments_active_organizer" ON "tournaments" ("organizer_id") WHERE "is_active" = true`,
    );
    await queryRunner.query(
      `ALTER TABLE "matches" ADD COLUMN "team_a_score" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "matches" ADD COLUMN "team_b_score" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "matches" ADD CONSTRAINT "CHK_matches_team_a_score_non_negative" CHECK ("team_a_score" IS NULL OR "team_a_score" >= 0)`,
    );
    await queryRunner.query(
      `ALTER TABLE "matches" ADD CONSTRAINT "CHK_matches_team_b_score_non_negative" CHECK ("team_b_score" IS NULL OR "team_b_score" >= 0)`,
    );
    await queryRunner.query(
      `ALTER TABLE "matches" ADD CONSTRAINT "CHK_matches_scores_set_together" CHECK (("team_a_score" IS NULL AND "team_b_score" IS NULL) OR ("team_a_score" IS NOT NULL AND "team_b_score" IS NOT NULL))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "matches" DROP CONSTRAINT "CHK_matches_scores_set_together"`,
    );
    await queryRunner.query(
      `ALTER TABLE "matches" DROP CONSTRAINT "CHK_matches_team_b_score_non_negative"`,
    );
    await queryRunner.query(
      `ALTER TABLE "matches" DROP CONSTRAINT "CHK_matches_team_a_score_non_negative"`,
    );
    await queryRunner.query(`ALTER TABLE "matches" DROP COLUMN "team_b_score"`);
    await queryRunner.query(`ALTER TABLE "matches" DROP COLUMN "team_a_score"`);
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_tournaments_active_organizer"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tournaments" DROP COLUMN "is_active"`,
    );
  }
}
