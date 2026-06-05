import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserCityStateAndAbout1779744000000 implements MigrationInterface {
  name = 'AddUserCityStateAndAbout1779744000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" ADD COLUMN "city" text`);
    await queryRunner.query(`ALTER TABLE "users" ADD COLUMN "state" varchar(2)`);
    await queryRunner.query(`ALTER TABLE "users" ADD COLUMN "about" text`);
    const playerProfileCityColumn = (await queryRunner.query(`
      SELECT 1
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'player_profiles'
        AND column_name = 'city'
    `)) as unknown[];
    if (playerProfileCityColumn.length > 0) {
      await queryRunner.query(`
        UPDATE "users" u
        SET
          "city" = pp."city",
          "state" = pp."state",
          "about" = pp."about"
        FROM "player_profiles" pp
        WHERE pp."user_id" = u."id"
      `);
      await queryRunner.query(
        `ALTER TABLE "player_profiles" DROP COLUMN "about"`,
      );
      await queryRunner.query(
        `ALTER TABLE "player_profiles" DROP COLUMN "state"`,
      );
      await queryRunner.query(
        `ALTER TABLE "player_profiles" DROP COLUMN "city"`,
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "about"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "state"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "city"`);
  }
}
