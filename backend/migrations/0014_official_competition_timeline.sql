-- 0014_official_competition_timeline.sql
-- Update public competition timeline items to the official IOE 2027 schedule
-- (8 milestones for all 3 competitions). Isolated to competition_timeline_items only.

INSERT INTO competition_timeline_items (id, competition_id, label, occurs_at, show_in_calendar, sort_order)
SELECT v.id, v.competition_id, v.label, v.occurs_at, 1, v.sort_order
FROM (
  SELECT 'tl-bc-1' AS id, 'comp-business-case' AS competition_id, 'Early Bird Registration' AS label, '10 - 15 Nov 2026' AS occurs_at, 1 AS sort_order
  UNION ALL SELECT 'tl-bc-2', 'comp-business-case', 'Normal Registration', '16 - 30 Nov 2026', 2
  UNION ALL SELECT 'tl-bc-3', 'comp-business-case', 'Last Chance Registration', '1 - 12 Dec 2026', 3
  UNION ALL SELECT 'tl-bc-4', 'comp-business-case', 'Preliminary Round', '13 Dec 2026', 4
  UNION ALL SELECT 'tl-bc-5', 'comp-business-case', 'Semifinalist Announcement', '18 Dec 2026', 5
  UNION ALL SELECT 'tl-bc-6', 'comp-business-case', 'Finalist Announcement', '22 Jan 2027', 6
  UNION ALL SELECT 'tl-bc-7', 'comp-business-case', 'Final Round', '3 Feb 2027', 7
  UNION ALL SELECT 'tl-bc-8', 'comp-business-case', 'Exhibition & Awarding Night', '4 Feb 2027', 8

  UNION ALL SELECT 'tl-pp-1', 'comp-paper-poster', 'Early Bird Registration', '10 - 15 Nov 2026', 1
  UNION ALL SELECT 'tl-pp-2', 'comp-paper-poster', 'Normal Registration', '16 - 30 Nov 2026', 2
  UNION ALL SELECT 'tl-pp-3', 'comp-paper-poster', 'Last Chance Registration', '1 - 12 Dec 2026', 3
  UNION ALL SELECT 'tl-pp-4', 'comp-paper-poster', 'Preliminary Round', '13 Dec 2026', 4
  UNION ALL SELECT 'tl-pp-5', 'comp-paper-poster', 'Semifinalist Announcement', '18 Dec 2026', 5
  UNION ALL SELECT 'tl-pp-6', 'comp-paper-poster', 'Finalist Announcement', '22 Jan 2027', 6
  UNION ALL SELECT 'tl-pp-7', 'comp-paper-poster', 'Final Round', '3 Feb 2027', 7
  UNION ALL SELECT 'tl-pp-8', 'comp-paper-poster', 'Exhibition & Awarding Night', '4 Feb 2027', 8

  UNION ALL SELECT 'tl-ds-1', 'comp-design', 'Early Bird Registration', '10 - 15 Nov 2026', 1
  UNION ALL SELECT 'tl-ds-2', 'comp-design', 'Normal Registration', '16 - 30 Nov 2026', 2
  UNION ALL SELECT 'tl-ds-3', 'comp-design', 'Last Chance Registration', '1 - 12 Dec 2026', 3
  UNION ALL SELECT 'tl-ds-4', 'comp-design', 'Preliminary Round', '13 Dec 2026', 4
  UNION ALL SELECT 'tl-ds-5', 'comp-design', 'Semifinalist Announcement', '18 Dec 2026', 5
  UNION ALL SELECT 'tl-ds-6', 'comp-design', 'Finalist Announcement', '22 Jan 2027', 6
  UNION ALL SELECT 'tl-ds-7', 'comp-design', 'Final Round', '3 Feb 2027', 7
  UNION ALL SELECT 'tl-ds-8', 'comp-design', 'Exhibition & Awarding Night', '4 Feb 2027', 8
) AS v
JOIN competitions c ON c.id = v.competition_id
WHERE 1 = 1
ON CONFLICT(id) DO UPDATE SET
  label = excluded.label,
  occurs_at = excluded.occurs_at,
  show_in_calendar = excluded.show_in_calendar,
  sort_order = excluded.sort_order;
