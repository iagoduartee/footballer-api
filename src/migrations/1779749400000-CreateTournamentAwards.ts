import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTournamentAwards1779749400000 implements MigrationInterface {
  name = 'CreateTournamentAwards1779749400000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE "tournament_award_type" AS ENUM (
        'BEST_PLAYER',
        'TOP_SCORER',
        'TOP_ASSIST'
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "tournament_awards" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "tournament_id" uuid NOT NULL,
        "player_id" uuid NOT NULL,
        "type" "tournament_award_type" NOT NULL,
        "created_at" timestamp NOT NULL DEFAULT now(),
        CONSTRAINT "PK_tournament_awards" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_tournament_awards_tournament_type" UNIQUE ("tournament_id", "type"),
        CONSTRAINT "FK_tournament_awards_tournament" FOREIGN KEY ("tournament_id") REFERENCES "tournaments"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_tournament_awards_player" FOREIGN KEY ("player_id") REFERENCES "player_profiles"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "IDX_tournament_awards_player_id" ON "tournament_awards" ("player_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_tournament_awards_tournament_id" ON "tournament_awards" ("tournament_id")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_tournament_awards_tournament_id"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_tournament_awards_player_id"`);
    await queryRunner.query(`DROP TABLE "tournament_awards"`);
    await queryRunner.query(`DROP TYPE "tournament_award_type"`);
  }
}
