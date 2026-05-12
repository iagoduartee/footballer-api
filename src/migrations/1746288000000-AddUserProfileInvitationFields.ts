import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserProfileInvitationFields1746288000000
  implements MigrationInterface
{
  name = 'AddUserProfileInvitationFields1746288000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD COLUMN "username" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD COLUMN "birthdate" date NOT NULL DEFAULT '1990-01-01'`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "birthdate" DROP DEFAULT`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_users_username" ON "users" ("username") WHERE "username" IS NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "player_profiles" ADD COLUMN "is_available_for_offers" boolean NOT NULL DEFAULT true`,
    );
    await queryRunner.query(
      `ALTER TABLE "coach_profiles" ADD COLUMN "is_available_for_offers" boolean NOT NULL DEFAULT true`,
    );
    await queryRunner.query(
      `ALTER TABLE "team_invitations" ADD COLUMN "message" text`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "team_invitations" DROP COLUMN "message"`,
    );
    await queryRunner.query(
      `ALTER TABLE "coach_profiles" DROP COLUMN "is_available_for_offers"`,
    );
    await queryRunner.query(
      `ALTER TABLE "player_profiles" DROP COLUMN "is_available_for_offers"`,
    );
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_users_username"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "birthdate"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "username"`);
  }
}
