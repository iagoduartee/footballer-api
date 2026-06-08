import { MigrationInterface, QueryRunner } from 'typeorm';

export class MigratePlayerAchievementsAndDeprecateLegacyFeed1779747000000
  implements MigrationInterface
{
  name = 'MigratePlayerAchievementsAndDeprecateLegacyFeed1779747000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE "player_achievements"
      SET "achievement_type" = 'HAT_TRICK'
      WHERE "achievement_type" = 'MATCH_TOP_SCORER'
        AND COALESCE("value", 0) >= 3
    `);
    await queryRunner.query(`
      UPDATE "player_achievements"
      SET "achievement_type" = 'MATCH_GOALS'
      WHERE "achievement_type" = 'MATCH_TOP_SCORER'
        AND COALESCE("value", 0) IN (1, 2)
    `);
    await queryRunner.query(`
      UPDATE "player_achievements"
      SET "achievement_type" = 'STRONG_PERFORMANCE'
      WHERE "achievement_type" = 'STAR_PERFORMANCE'
    `);
    await queryRunner.query(`
      DELETE FROM "player_achievements"
      WHERE "achievement_type" = 'DEFENSIVE_WALL'
    `);
    await queryRunner.query(`
      DELETE FROM "player_achievements"
      WHERE "achievement_type" IN ('MATCH_TOP_SCORER', 'STAR_PERFORMANCE')
    `);
    await queryRunner.query(`
      UPDATE "feed_items"
      SET "payload" = jsonb_set(
        "payload",
        '{achievementType}',
        '"STRONG_PERFORMANCE"'
      )
      WHERE "event_type" = 'ACHIEVEMENT_UNLOCKED'
        AND COALESCE("payload"->>'achievementType', '') = 'STAR_PERFORMANCE'
    `);
    await queryRunner.query(`
      UPDATE "feed_items"
      SET "payload" = jsonb_set(
        "payload",
        '{achievementType}',
        '"HAT_TRICK"'
      )
      WHERE "event_type" = 'ACHIEVEMENT_UNLOCKED'
        AND COALESCE("payload"->>'achievementType', '') = 'MATCH_TOP_SCORER'
        AND COALESCE(("payload"->>'value')::int, 0) >= 3
    `);
    await queryRunner.query(`
      UPDATE "feed_items"
      SET "payload" = jsonb_set(
        "payload",
        '{achievementType}',
        '"MATCH_GOALS"'
      )
      WHERE "event_type" = 'ACHIEVEMENT_UNLOCKED'
        AND COALESCE("payload"->>'achievementType', '') = 'MATCH_TOP_SCORER'
        AND COALESCE(("payload"->>'value')::int, 0) IN (1, 2)
    `);
    await queryRunner.query(`
      DELETE FROM "feed_items"
      WHERE "event_type" = 'HIGH_PERFORMANCE_MATCH'
    `);
    await queryRunner.query(`
      DELETE FROM "feed_items"
      WHERE "event_type" = 'ACHIEVEMENT_UNLOCKED'
        AND COALESCE("payload"->>'achievementType', '') IN (
          'DEFENSIVE_WALL',
          'MATCH_TOP_SCORER',
          'STAR_PERFORMANCE'
        )
    `);
    await queryRunner.query(`
      DELETE FROM "feed_items"
      WHERE "event_type" = 'ACHIEVEMENT_UNLOCKED'
        AND COALESCE("payload"->>'achievementType', '') NOT IN (
          'ELITE_PERFORMANCE',
          'HAT_TRICK',
          'PLAYMAKER',
          'CLEAN_SHEET'
        )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE "player_achievements"
      SET "achievement_type" = 'STAR_PERFORMANCE'
      WHERE "achievement_type" = 'STRONG_PERFORMANCE'
    `);
    await queryRunner.query(`
      UPDATE "player_achievements"
      SET "achievement_type" = 'MATCH_TOP_SCORER'
      WHERE "achievement_type" IN ('HAT_TRICK', 'MATCH_GOALS')
    `);
    await queryRunner.query(`
      UPDATE "feed_items"
      SET "priority" = 'MEDIUM'
      WHERE "event_type" = 'HIGH_PERFORMANCE_MATCH'
    `);
    await queryRunner.query(`
      UPDATE "feed_items"
      SET "priority" = 'MEDIUM'
      WHERE "event_type" = 'ACHIEVEMENT_UNLOCKED'
        AND COALESCE("payload"->>'achievementType', '') NOT IN (
          'ELITE_PERFORMANCE',
          'HAT_TRICK',
          'PLAYMAKER',
          'CLEAN_SHEET'
        )
    `);
  }
}
