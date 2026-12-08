-- 0015_official_competition_timeline.sql
-- Update public competition timeline items to the official IOE 2027 schedule
-- (8 milestones for all 3 competitions). Isolated to competition_timeline_items only.

WITH v(id, competition_id, label, occurs_at, sort_order) AS (
  VALUES
  ('tl-bc-1', 'comp-business-case', 'Early Bird Registration', '10 - 15 Nov 2026', 1),
  ('tl-bc-2', 'comp-business-case', 'Normal Registration', '16 - 30 Nov 2026', 2),
  ('tl-bc-3', 'comp-business-case', 'Last Chance Registration', '1 - 12 Dec 2026', 3),
  ('tl-bc-4', 'comp-business-case', 'Preliminary Round', '13 Dec 2026', 4),
  ('tl-bc-5', 'comp-business-case', 'Semifinalist Announcement', '18 Dec 2026', 5),
  ('tl-bc-6', 'comp-business-case', 'Finalist Announcement', '22 Jan 2027', 6),
  ('tl-bc-7', 'comp-business-case', 'Final Round', '3 Feb 2027', 7),
  ('tl-bc-8', 'comp-business-case', 'Exhibition & Awarding Night', '4 Feb 2027', 8),
  ('tl-pp-1', 'comp-paper-poster', 'Early Bird Registration', '10 - 15 Nov 2026', 1),
  ('tl-pp-2', 'comp-paper-poster', 'Normal Registration', '16 - 30 Nov 2026', 2),
  ('tl-pp-3', 'comp-paper-poster', 'Last Chance Registration', '1 - 12 Dec 2026', 3),
  ('tl-pp-4', 'comp-paper-poster', 'Preliminary Round', '13 Dec 2026', 4),
  ('tl-pp-5', 'comp-paper-poster', 'Semifinalist Announcement', '18 Dec 2026', 5),
  ('tl-pp-6', 'comp-paper-poster', 'Finalist Announcement', '22 Jan 2027', 6),
  ('tl-pp-7', 'comp-paper-poster', 'Final Round', '3 Feb 2027', 7),
  ('tl-pp-8', 'comp-paper-poster', 'Exhibition & Awarding Night', '4 Feb 2027', 8),
  ('tl-ds-1', 'comp-design', 'Early Bird Registration', '10 - 15 Nov 2026', 1),
  ('tl-ds-2', 'comp-design', 'Normal Registration', '16 - 30 Nov 2026', 2),
  ('tl-ds-3', 'comp-design', 'Last Chance Registration', '1 - 12 Dec 2026', 3),
  ('tl-ds-4', 'comp-design', 'Preliminary Round', '13 Dec 2026', 4),
  ('tl-ds-5', 'comp-design', 'Semifinalist Announcement', '18 Dec 2026', 5),
  ('tl-ds-6', 'comp-design', 'Finalist Announcement', '22 Jan 2027', 6),
  ('tl-ds-7', 'comp-design', 'Final Round', '3 Feb 2027', 7),
  ('tl-ds-8', 'comp-design', 'Exhibition & Awarding Night', '4 Feb 2027', 8)
)
INSERT INTO competition_timeline_items (id, competition_id, label, occurs_at, show_in_calendar, sort_order)
SELECT v.id, v.competition_id, v.label, v.occurs_at, 1, v.sort_order
FROM v
JOIN competitions c ON c.id = v.competition_id
WHERE 1 = 1
ON CONFLICT(id) DO UPDATE SET
  label = excluded.label,
  occurs_at = excluded.occurs_at,
  show_in_calendar = excluded.show_in_calendar,
  sort_order = excluded.sort_order;
