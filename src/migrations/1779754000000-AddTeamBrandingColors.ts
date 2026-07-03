import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTeamBrandingColors1779754000000 implements MigrationInterface {
  name = 'AddTeamBrandingColors1779754000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "teams" ADD COLUMN "primary_color" varchar(7)`,
    );
    await queryRunner.query(
      `ALTER TABLE "teams" ADD COLUMN "secondary_color" varchar(7)`,
    );
    await queryRunner.query(
      `ALTER TABLE "teams" ADD COLUMN "accent_color" varchar(7)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "teams" DROP COLUMN "accent_color"`);
    await queryRunner.query(`ALTER TABLE "teams" DROP COLUMN "secondary_color"`);
    await queryRunner.query(`ALTER TABLE "teams" DROP COLUMN "primary_color"`);
  }
}
