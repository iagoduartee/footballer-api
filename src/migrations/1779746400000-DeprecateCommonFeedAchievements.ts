import { MigrationInterface, QueryRunner } from 'typeorm';

export class DeprecateCommonFeedAchievements1779746400000
  implements MigrationInterface
{
  name = 'DeprecateCommonFeedAchievements1779746400000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE "feed_items"
      SET "priority" = 'LOW'
      WHERE "event_type" = 'ACHIEVEMENT_UNLOCKED'
        AND COALESCE("payload"->>'achievementType', '') NOT IN ('ELITE_PERFORMANCE', 'STAR_PERFORMANCE')
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE "feed_items"
      SET "priority" = 'MEDIUM'
      WHERE "event_type" = 'ACHIEVEMENT_UNLOCKED'
        AND COALESCE("payload"->>'achievementType', '') NOT IN ('ELITE_PERFORMANCE', 'STAR_PERFORMANCE')
    `);
  }
}
