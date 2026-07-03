BEGIN;

-- Campeonato TCC do Iagod
-- Simula partidas com eventos e stats. Não encerra o campeonato.

DELETE FROM match_events WHERE match_id IN (
  SELECT id FROM matches WHERE tournament_id = '6884e5c7-9273-4678-b373-b6ccf2fbb81c'
);
DELETE FROM match_player_stats WHERE match_id IN (
  SELECT id FROM matches WHERE tournament_id = '6884e5c7-9273-4678-b373-b6ccf2fbb81c'
);
CREATE TEMP TABLE sim_scores (
  match_id uuid PRIMARY KEY,
  team_a_score int NOT NULL,
  team_b_score int NOT NULL
);

CREATE TEMP TABLE sim_events (
  match_id uuid NOT NULL,
  team_id uuid NOT NULL,
  player_id uuid NOT NULL,
  type varchar(20) NOT NULL,
  minute int NOT NULL,
  related_player_id uuid
);

CREATE TEMP TABLE sim_stats (
  match_id uuid NOT NULL,
  player_id uuid NOT NULL,
  goals int NOT NULL DEFAULT 0,
  assists int NOT NULL DEFAULT 0,
  yellow_cards int NOT NULL DEFAULT 0,
  red_cards int NOT NULL DEFAULT 0,
  is_mvp boolean NOT NULL DEFAULT false,
  PRIMARY KEY (match_id, player_id)
);

INSERT INTO sim_scores (match_id, team_a_score, team_b_score) VALUES
  ('d9d48a36-d2cc-4f7c-b939-d3f0142279db', 2, 1), -- SP 2-1 Palmeiras
  ('039392ad-182e-46ae-9ce1-a8455acc25b7', 4, 1), -- Grêmio 4-1 Flamengo
  ('2f23c6e4-601e-4e5e-9ab9-e05a5f12c511', 1, 2), -- SP 1-2 Flamengo
  ('712ae6ff-5472-414b-b20d-8007a94f94fe', 0, 3), -- Palmeiras 0-3 Grêmio
  ('4faaef5f-40b7-4f2c-85b8-6303c302579b', 1, 4), -- SP 1-4 Grêmio
  ('73891e37-07ae-48a5-8aba-34478f5ac3d2', 3, 1); -- Flamengo 3-1 Palmeiras

INSERT INTO sim_events (match_id, team_id, player_id, type, minute, related_player_id) VALUES
  -- SP 2-1 Palmeiras
  ('d9d48a36-d2cc-4f7c-b939-d3f0142279db', 'c1b40a73-ef93-4499-b3db-c44ed67858be', 'bb314c0a-8136-42db-b837-1dd558dee24d', 'GOAL', 12, NULL),
  ('d9d48a36-d2cc-4f7c-b939-d3f0142279db', 'c1b40a73-ef93-4499-b3db-c44ed67858be', 'fa1744fa-32cb-4583-818d-6bf003dc2f27', 'GOAL', 34, 'a15f741c-41c8-4137-82cd-b7af5ae6ae65'),
  ('d9d48a36-d2cc-4f7c-b939-d3f0142279db', '6046ad9c-0893-44e1-a591-ade21b5d2516', '18ef91e8-df36-477c-b490-49f77f905f10', 'GOAL', 58, NULL),
  -- Grêmio 4-1 Flamengo
  ('039392ad-182e-46ae-9ce1-a8455acc25b7', 'bd79e6b6-53ff-48eb-bb8d-2c6f4aa29c9c', '8d380bc4-072b-4043-b647-ddb3ca0492ac', 'GOAL', 8, '8d8acd28-7de2-4338-bac5-49071248f3d9'),
  ('039392ad-182e-46ae-9ce1-a8455acc25b7', 'bd79e6b6-53ff-48eb-bb8d-2c6f4aa29c9c', '8d380bc4-072b-4043-b647-ddb3ca0492ac', 'GOAL', 24, NULL),
  ('039392ad-182e-46ae-9ce1-a8455acc25b7', 'bd79e6b6-53ff-48eb-bb8d-2c6f4aa29c9c', 'fb1de732-5c5e-4046-9305-8d879e6f9366', 'GOAL', 31, '8d380bc4-072b-4043-b647-ddb3ca0492ac'),
  ('039392ad-182e-46ae-9ce1-a8455acc25b7', 'bd79e6b6-53ff-48eb-bb8d-2c6f4aa29c9c', '917e8253-ab14-43fd-9e92-9fa289ba93a3', 'GOAL', 39, NULL),
  ('039392ad-182e-46ae-9ce1-a8455acc25b7', '9b66e7e9-fb70-45b4-bbf4-b6fe2365af2d', '21b38cb3-501e-4fd4-a43b-28a36887f1c7', 'GOAL', 52, NULL),
  ('039392ad-182e-46ae-9ce1-a8455acc25b7', '9b66e7e9-fb70-45b4-bbf4-b6fe2365af2d', '52697ae7-d6c4-44bf-a34a-d41b481ad7c0', 'YELLOW_CARD', 60, NULL),
  -- SP 1-2 Flamengo
  ('2f23c6e4-601e-4e5e-9ab9-e05a5f12c511', '9b66e7e9-fb70-45b4-bbf4-b6fe2365af2d', '21b38cb3-501e-4fd4-a43b-28a36887f1c7', 'GOAL', 15, NULL),
  ('2f23c6e4-601e-4e5e-9ab9-e05a5f12c511', '9b66e7e9-fb70-45b4-bbf4-b6fe2365af2d', 'f4520378-e0b5-4465-94a4-ca0480c77108', 'GOAL', 33, 'ae367bc1-41d5-4a0e-b653-356970af55a4'),
  ('2f23c6e4-601e-4e5e-9ab9-e05a5f12c511', 'c1b40a73-ef93-4499-b3db-c44ed67858be', 'a15f741c-41c8-4137-82cd-b7af5ae6ae65', 'GOAL', 70, NULL),
  -- Palmeiras 0-3 Grêmio
  ('712ae6ff-5472-414b-b20d-8007a94f94fe', 'bd79e6b6-53ff-48eb-bb8d-2c6f4aa29c9c', '8d380bc4-072b-4043-b647-ddb3ca0492ac', 'GOAL', 6, '8d8acd28-7de2-4338-bac5-49071248f3d9'),
  ('712ae6ff-5472-414b-b20d-8007a94f94fe', 'bd79e6b6-53ff-48eb-bb8d-2c6f4aa29c9c', '5cd010f4-000a-4658-af84-82fb6f1df290', 'GOAL', 19, '8d380bc4-072b-4043-b647-ddb3ca0492ac'),
  ('712ae6ff-5472-414b-b20d-8007a94f94fe', 'bd79e6b6-53ff-48eb-bb8d-2c6f4aa29c9c', '8d380bc4-072b-4043-b647-ddb3ca0492ac', 'GOAL', 37, '8d8acd28-7de2-4338-bac5-49071248f3d9'),
  -- SP 1-4 Grêmio
  ('4faaef5f-40b7-4f2c-85b8-6303c302579b', 'c1b40a73-ef93-4499-b3db-c44ed67858be', 'bb314c0a-8136-42db-b837-1dd558dee24d', 'GOAL', 11, NULL),
  ('4faaef5f-40b7-4f2c-85b8-6303c302579b', 'bd79e6b6-53ff-48eb-bb8d-2c6f4aa29c9c', '8d380bc4-072b-4043-b647-ddb3ca0492ac', 'GOAL', 18, NULL),
  ('4faaef5f-40b7-4f2c-85b8-6303c302579b', 'bd79e6b6-53ff-48eb-bb8d-2c6f4aa29c9c', '9199c727-16a5-4906-bf99-ce5a7d6e77d3', 'GOAL', 27, '8d380bc4-072b-4043-b647-ddb3ca0492ac'),
  ('4faaef5f-40b7-4f2c-85b8-6303c302579b', 'bd79e6b6-53ff-48eb-bb8d-2c6f4aa29c9c', 'fb1de732-5c5e-4046-9305-8d879e6f9366', 'GOAL', 41, '8d380bc4-072b-4043-b647-ddb3ca0492ac'),
  ('4faaef5f-40b7-4f2c-85b8-6303c302579b', 'bd79e6b6-53ff-48eb-bb8d-2c6f4aa29c9c', '5cd010f4-000a-4658-af84-82fb6f1df290', 'GOAL', 55, '8d8acd28-7de2-4338-bac5-49071248f3d9'),
  -- Flamengo 3-1 Palmeiras
  ('73891e37-07ae-48a5-8aba-34478f5ac3d2', '9b66e7e9-fb70-45b4-bbf4-b6fe2365af2d', 'ae367bc1-41d5-4a0e-b653-356970af55a4', 'GOAL', 10, NULL),
  ('73891e37-07ae-48a5-8aba-34478f5ac3d2', '9b66e7e9-fb70-45b4-bbf4-b6fe2365af2d', '21b38cb3-501e-4fd4-a43b-28a36887f1c7', 'GOAL', 28, NULL),
  ('73891e37-07ae-48a5-8aba-34478f5ac3d2', '9b66e7e9-fb70-45b4-bbf4-b6fe2365af2d', 'f4520378-e0b5-4465-94a4-ca0480c77108', 'GOAL', 45, NULL),
  ('73891e37-07ae-48a5-8aba-34478f5ac3d2', '6046ad9c-0893-44e1-a591-ade21b5d2516', 'aaf67d1c-7406-4e0a-9db3-e639cd77b671', 'GOAL', 67, NULL);

-- Stats derivados dos eventos + MVP Gabriel Mec nos jogos do Grêmio
INSERT INTO sim_stats (match_id, player_id, goals, assists, yellow_cards, red_cards, is_mvp)
SELECT e.match_id, e.player_id,
  COUNT(*) FILTER (WHERE e.type = 'GOAL'),
  0,
  COUNT(*) FILTER (WHERE e.type = 'YELLOW_CARD'),
  COUNT(*) FILTER (WHERE e.type = 'RED_CARD'),
  false
FROM sim_events e
GROUP BY e.match_id, e.player_id;

INSERT INTO sim_stats (match_id, player_id, goals, assists, yellow_cards, red_cards, is_mvp)
SELECT e.match_id, e.related_player_id, 0, COUNT(*), 0, 0, false
FROM sim_events e
WHERE e.type = 'GOAL' AND e.related_player_id IS NOT NULL
GROUP BY e.match_id, e.related_player_id
ON CONFLICT (match_id, player_id) DO UPDATE SET
  assists = sim_stats.assists + EXCLUDED.assists;

UPDATE sim_stats SET is_mvp = true
WHERE player_id = '8d380bc4-072b-4043-b647-ddb3ca0492ac'
  AND match_id IN (
    '039392ad-182e-46ae-9ce1-a8455acc25b7',
    '712ae6ff-5472-414b-b20d-8007a94f94fe',
    '4faaef5f-40b7-4f2c-85b8-6303c302579b'
  );

UPDATE matches m
SET
  status = 'FINISHED',
  team_a_score = s.team_a_score,
  team_b_score = s.team_b_score,
  match_date = COALESCE(m.match_date, NOW())
FROM sim_scores s
WHERE m.id = s.match_id;

INSERT INTO match_events (match_id, team_id, player_id, type, minute, related_player_id)
SELECT match_id, team_id, player_id, type, minute, related_player_id
FROM sim_events;

INSERT INTO match_player_stats (
  match_id, player_id, team_id, did_play, goals, assists,
  yellow_cards, red_cards, is_mvp, system_rating
)
SELECT
  m.id,
  pp.id,
  tm.team_id,
  true,
  COALESCE(ss.goals, 0),
  COALESCE(ss.assists, 0),
  COALESCE(ss.yellow_cards, 0),
  COALESCE(ss.red_cards, 0),
  COALESCE(ss.is_mvp, false),
  ROUND((
    6.0
    + COALESCE(ss.goals, 0) * 0.7
    + COALESCE(ss.assists, 0) * 0.5
    + CASE WHEN COALESCE(ss.is_mvp, false) THEN 1.0 ELSE 0 END
    - COALESCE(ss.yellow_cards, 0) * 0.3
    - COALESCE(ss.red_cards, 0) * 1.5
  )::numeric, 1)
FROM matches m
JOIN team_memberships tm
  ON tm.team_id IN (m.team_a_id, m.team_b_id)
 AND tm.left_at IS NULL
JOIN player_profiles pp ON pp.id = tm.player_id
LEFT JOIN sim_stats ss ON ss.match_id = m.id AND ss.player_id = pp.id
WHERE m.tournament_id = '6884e5c7-9273-4678-b373-b6ccf2fbb81c';

-- Atualiza player_stats agregado para jogadores do torneio
INSERT INTO player_stats (player_id, total_goals, total_assists, matches_played, rating_count, rating_sum, average_rating, best_rating, last_updated_at)
SELECT
  mps.player_id,
  SUM(mps.goals),
  SUM(mps.assists),
  COUNT(*) FILTER (WHERE mps.did_play),
  COUNT(*) FILTER (WHERE mps.system_rating IS NOT NULL),
  COALESCE(SUM(mps.system_rating), 0),
  CASE WHEN COUNT(*) FILTER (WHERE mps.system_rating IS NOT NULL) > 0
    THEN ROUND(SUM(mps.system_rating) / COUNT(*) FILTER (WHERE mps.system_rating IS NOT NULL), 2)
    ELSE NULL END,
  MAX(mps.system_rating),
  NOW()
FROM match_player_stats mps
JOIN matches m ON m.id = mps.match_id
WHERE m.tournament_id = '6884e5c7-9273-4678-b373-b6ccf2fbb81c'
GROUP BY mps.player_id
ON CONFLICT (player_id) DO UPDATE SET
  total_goals = player_stats.total_goals + EXCLUDED.total_goals,
  total_assists = player_stats.total_assists + EXCLUDED.total_assists,
  matches_played = player_stats.matches_played + EXCLUDED.matches_played,
  rating_count = player_stats.rating_count + EXCLUDED.rating_count,
  rating_sum = player_stats.rating_sum + EXCLUDED.rating_sum,
  average_rating = CASE
    WHEN player_stats.rating_count + EXCLUDED.rating_count > 0
    THEN ROUND((player_stats.rating_sum + EXCLUDED.rating_sum) / (player_stats.rating_count + EXCLUDED.rating_count), 2)
    ELSE NULL END,
  best_rating = GREATEST(COALESCE(player_stats.best_rating, 0), COALESCE(EXCLUDED.best_rating, 0)),
  last_updated_at = NOW();

-- Depois rode: npx ts-node -r tsconfig-paths/register scripts/generate-match-side-effects.ts

COMMIT;
