import { MigrationInterface, QueryRunner } from 'typeorm';

export class ReplaceTournamentIsActiveWithStatus1779738600000 implements MigrationInterface {
  name = 'ReplaceTournamentIsActiveWithStatus1779738600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "tournament_status" AS ENUM ('UPCOMING', 'IN_PROGRESS', 'FINISHED', 'CANCELED')`,
    );
    await queryRunner.query(
      `ALTER TABLE "tournaments" ADD COLUMN "description" text NOT NULL DEFAULT ''`,
    );
    await queryRunner.query(
      `ALTER TABLE "tournaments" ADD COLUMN "start_date" timestamp NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "tournaments" ADD COLUMN "end_date" timestamp NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "tournaments" ADD COLUMN "status" "tournament_status" NOT NULL DEFAULT 'UPCOMING'`,
    );
    await queryRunner.query(
      `UPDATE "tournaments" SET "status" = 'IN_PROGRESS' WHERE "is_active" = true`,
    );
    await queryRunner.query(
      `ALTER TABLE "tournaments" ADD COLUMN "created_at" timestamp NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "tournaments" ADD COLUMN "updated_at" timestamp NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_tournaments_active_organizer"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tournaments" DROP COLUMN "is_active"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "tournaments" ADD COLUMN "is_active" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `UPDATE "tournaments" SET "is_active" = true WHERE "status" = 'IN_PROGRESS'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_tournaments_active_organizer" ON "tournaments" ("organizer_id") WHERE "is_active" = true`,
    );
    await queryRunner.query(
      `ALTER TABLE "tournaments" DROP COLUMN "updated_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tournaments" DROP COLUMN "created_at"`,
    );
    await queryRunner.query(`ALTER TABLE "tournaments" DROP COLUMN "status"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "tournament_status"`);
    await queryRunner.query(`ALTER TABLE "tournaments" DROP COLUMN "end_date"`);
    await queryRunner.query(
      `ALTER TABLE "tournaments" DROP COLUMN "start_date"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tournaments" DROP COLUMN "description"`,
    );
  }
}
