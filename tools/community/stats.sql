-- Samletall til «Fra andre kjøkken». Bare frivillig delte poser (hendelsen resultat_sendt) og bare summer ut, aldri enkeltposer.
-- Høyst 3 poser per besøkende teller, så 20 poser alltid kommer fra minst 7. Urimelige verdier og testdata er utelatt.
WITH felt AS (
  SELECT e.event_id, e.session_id, e.created_at, d.data_key AS k,
         COALESCE(d.number_value, CASE WHEN d.string_value ~ '^[0-9]{1,6}(\.[0-9]{1,4})?$' THEN d.string_value::numeric END) AS tall, d.string_value AS tekst
  FROM website_event e JOIN event_data d ON d.website_event_id = e.event_id
  WHERE e.website_id = 'e1426851-c8f2-448f-9bd7-b52b4920187d' AND e.event_name = 'resultat_sendt'
), pose AS (
  SELECT event_id, session_id, created_at,
         max(tekst) FILTER (WHERE k = 'result') AS resultat,
         max(tekst) FILTER (WHERE k = 'watt') AS watt,
         max(tall) FILTER (WHERE k = 'stopped_s') AS stopp,
         max(tall) FILTER (WHERE k = 'pops') AS popp,
         bool_or(tekst LIKE '%TEST%') AS test
  FROM felt GROUP BY 1, 2, 3
), gyldig AS (
  SELECT *, row_number() OVER (PARTITION BY session_id ORDER BY created_at, event_id) AS nr
  FROM pose WHERE NOT COALESCE(test, false) AND resultat IN ('perfect', 'burnt', 'unpopped') AND stopp BETWEEN 60 AND 420 AND popp BETWEEN 15 AND 1500
), gruppe AS (
  SELECT watt, count(*) AS n,
         round(percentile_cont(0.25) WITHIN GROUP (ORDER BY stopp) / 5) * 5 AS lo,
         round(percentile_cont(0.75) WITHIN GROUP (ORDER BY stopp) / 5) * 5 AS hi
  FROM gyldig WHERE nr <= 3 AND resultat = 'perfect' AND watt IN ('600', '700', '800', '900', '1000', '1100+') GROUP BY watt
)
SELECT json_build_object(
  'total', (SELECT count(*) FROM gyldig WHERE nr <= 3), 'goal', 20,
  'groups', COALESCE((SELECT json_agg(CASE WHEN n >= 20 THEN json_build_object('watt', watt, 'n', n, 'lo', lo, 'hi', hi) ELSE json_build_object('watt', watt, 'n', n) END
                      ORDER BY replace(watt, '+', '')::int) FROM gruppe), '[]'::json));
