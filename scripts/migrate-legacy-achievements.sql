-- Renomeia badges legados em player_achievements
UPDATE "player_achievements"
SET "achievement_type" = 'HAT_TRICK'
WHERE "achievement_type" = 'MATCH_TOP_SCORER'
  AND COALESCE("value", 0) >= 3;

UPDATE "player_achievements"
SET "achievement_type" = 'MATCH_GOALS'
WHERE "achievement_type" = 'MATCH_TOP_SCORER'
  AND COALESCE("value", 0) IN (1, 2);

UPDATE "player_achievements"
SET "achievement_type" = 'STRONG_PERFORMANCE'
WHERE "achievement_type" = 'STAR_PERFORMANCE';

-- Remove badges que não existem mais no catálogo
DELETE FROM "player_achievements"
WHERE "achievement_type" = 'DEFENSIVE_WALL';

DELETE FROM "player_achievements"
WHERE "achievement_type" IN ('MATCH_TOP_SCORER', 'STAR_PERFORMANCE');

-- Atualiza payloads legados no feed antes de limpar
UPDATE "feed_items"
SET "payload" = jsonb_set("payload", '{achievementType}', '"STRONG_PERFORMANCE"')
WHERE "event_type" = 'ACHIEVEMENT_UNLOCKED'
  AND COALESCE("payload"->>'achievementType', '') = 'STAR_PERFORMANCE';

UPDATE "feed_items"
SET "payload" = jsonb_set("payload", '{achievementType}', '"HAT_TRICK"')
WHERE "event_type" = 'ACHIEVEMENT_UNLOCKED'
  AND COALESCE("payload"->>'achievementType', '') = 'MATCH_TOP_SCORER'
  AND COALESCE(("payload"->>'value')::int, 0) >= 3;

UPDATE "feed_items"
SET "payload" = jsonb_set("payload", '{achievementType}', '"MATCH_GOALS"')
WHERE "event_type" = 'ACHIEVEMENT_UNLOCKED'
  AND COALESCE("payload"->>'achievementType', '') = 'MATCH_TOP_SCORER'
  AND COALESCE(("payload"->>'value')::int, 0) IN (1, 2);

-- Remove conceitos paralelos e posts de badge fora do feed global
DELETE FROM "feed_items"
WHERE "event_type" = 'HIGH_PERFORMANCE_MATCH';

DELETE FROM "feed_items"
WHERE "event_type" = 'ACHIEVEMENT_UNLOCKED'
  AND COALESCE("payload"->>'achievementType', '') IN (
    'DEFENSIVE_WALL',
    'MATCH_TOP_SCORER',
    'STAR_PERFORMANCE'
  );

DELETE FROM "feed_items"
WHERE "event_type" = 'ACHIEVEMENT_UNLOCKED'
  AND COALESCE("payload"->>'achievementType', '') NOT IN (
    'ELITE_PERFORMANCE',
    'HAT_TRICK',
    'PLAYMAKER',
    'CLEAN_SHEET'
  );
