import { MigrationInterface, QueryRunner } from 'typeorm';

export class LeagueTournamentEngine1779753000000 implements MigrationInterface {
  name = 'LeagueTournamentEngine1779753000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE "tournament_type" AS ENUM ('LEAGUE', 'KNOCKOUT')
    `);
    await queryRunner.query(`
      CREATE TYPE "league_format" AS ENUM ('SINGLE_LEG', 'DOUBLE_LEG')
    `);
    await queryRunner.query(`
      ALTER TABLE "tournaments"
      ADD COLUMN "type" "tournament_type" NOT NULL DEFAULT 'LEAGUE'
    `);
    await queryRunner.query(`
      ALTER TABLE "tournaments"
      ADD COLUMN "league_format" "league_format" NOT NULL DEFAULT 'SINGLE_LEG'
    `);
    await queryRunner.query(`
      CREATE TABLE "tournament_rounds" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "tournament_id" uuid NOT NULL,
        "round_number" integer NOT NULL,
        "created_at" timestamp NOT NULL DEFAULT now(),
        CONSTRAINT "PK_tournament_rounds" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_tournament_rounds_tournament_round" UNIQUE ("tournament_id", "round_number"),
        CONSTRAINT "FK_tournament_rounds_tournament" FOREIGN KEY ("tournament_id") REFERENCES "tournaments"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_tournament_rounds_tournament_id" ON "tournament_rounds" ("tournament_id")
    `);
    await queryRunner.query(`
      ALTER TABLE "matches" ADD COLUMN "round_id" uuid
    `);
    await queryRunner.query(`
      ALTER TABLE "matches"
      ADD CONSTRAINT "FK_matches_round"
      FOREIGN KEY ("round_id") REFERENCES "tournament_rounds"("id") ON DELETE SET NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "matches" DROP CONSTRAINT IF EXISTS "FK_matches_round"`,
    );
    await queryRunner.query(`ALTER TABLE "matches" DROP COLUMN "round_id"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_tournament_rounds_tournament_id"`);
    await queryRunner.query(`DROP TABLE "tournament_rounds"`);
    await queryRunner.query(`ALTER TABLE "tournaments" DROP COLUMN "league_format"`);
    await queryRunner.query(`ALTER TABLE "tournaments" DROP COLUMN "type"`);
    await queryRunner.query(`DROP TYPE "league_format"`);
    await queryRunner.query(`DROP TYPE "tournament_type"`);
  }
}
