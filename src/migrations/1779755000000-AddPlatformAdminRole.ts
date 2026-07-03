import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPlatformAdminRole1779755000000 implements MigrationInterface {
  name = 'AddPlatformAdminRole1779755000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "CHK_users_default_role"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "CHK_users_default_role" CHECK ("default_role" IS NULL OR "default_role" IN ('PLAYER', 'COACH', 'COMPETITION_ORGANIZER', 'PLATFORM_ADMIN'))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "CHK_users_default_role"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "CHK_users_default_role" CHECK ("default_role" IS NULL OR "default_role" IN ('PLAYER', 'COACH', 'COMPETITION_ORGANIZER'))`,
    );
  }
}
