import { MigrationInterface, QueryRunner } from 'typeorm';

export class TournamentLifecycleManagement1779748800000 implements MigrationInterface {
  name = 'TournamentLifecycleManagement1779748800000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TYPE "match_status" ADD VALUE IF NOT EXISTS 'CANCELLED'`,
    );
    await queryRunner.query(
      `ALTER TABLE "tournaments" ADD COLUMN "champion_team_id" uuid`,
    );
    await queryRunner.query(
      `ALTER TABLE "tournaments" ADD COLUMN "started_at" timestamp`,
    );
    await queryRunner.query(
      `ALTER TABLE "tournaments" ADD COLUMN "finished_at" timestamp`,
    );
    await queryRunner.query(`
      ALTER TABLE "tournaments"
      ADD CONSTRAINT "FK_tournaments_champion_team"
      FOREIGN KEY ("champion_team_id") REFERENCES "teams"("id") ON DELETE SET NULL
    `);
    await queryRunner.query(`
      CREATE TABLE "team_titles" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "team_id" uuid NOT NULL,
        "tournament_id" uuid NOT NULL,
        "created_at" timestamp NOT NULL DEFAULT now(),
        CONSTRAINT "PK_team_titles" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_team_titles_team_tournament" UNIQUE ("team_id", "tournament_id"),
        CONSTRAINT "FK_team_titles_team" FOREIGN KEY ("team_id") REFERENCES "teams"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_team_titles_tournament" FOREIGN KEY ("tournament_id") REFERENCES "tournaments"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "IDX_team_titles_team_id" ON "team_titles" ("team_id")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_team_titles_team_id"`);
    await queryRunner.query(`DROP TABLE "team_titles"`);
    await queryRunner.query(
      `ALTER TABLE "tournaments" DROP CONSTRAINT IF EXISTS "FK_tournaments_champion_team"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tournaments" DROP COLUMN "finished_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tournaments" DROP COLUMN "started_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tournaments" DROP COLUMN "champion_team_id"`,
    );
  }
}
