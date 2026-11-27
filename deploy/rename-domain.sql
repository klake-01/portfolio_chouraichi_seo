-- Rewrites the old domain (chouraichi-seo.com) to www.yassinechouraichi.com in stored content.
-- Idempotent. Run on any database restored from an older dump:
--   docker exec -i <postgres-container> psql -U postgres -d portfolio_db < deploy/rename-domain.sql
-- Analytics events, AI task logs and admin accounts are left untouched (history / login identity).
DO $$
DECLARE
  c record;
  expr text;
  pair text[];
  -- Applied in order: most specific first.
  pairs text[][] := ARRAY[
    ['www.chouraichi-seo.com', 'chouraichi-seo.com'],
    ['replay.chouraichi-seo.com', 'replay.yassinechouraichi.com'],
    ['http://chouraichi-seo.com', 'https://chouraichi-seo.com'],
    ['https://chouraichi-seo.com', 'https://www.yassinechouraichi.com'],
    ['@chouraichi-seo.com', '@yassinechouraichi.com'],
    ['chouraichi-seo.com', 'www.yassinechouraichi.com']
  ];
BEGIN
  FOR c IN
    SELECT table_name, column_name, data_type
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND data_type IN ('text', 'character varying', 'jsonb', 'json')
      AND table_name NOT IN ('_prisma_migrations', 'admin_users', 'ai_tasks', 'page_analytics_events')
  LOOP
    expr := format('%I::text', c.column_name);
    FOREACH pair SLICE 1 IN ARRAY pairs LOOP
      expr := format('replace(%s, %L, %L)', expr, pair[1], pair[2]);
    END LOOP;
    IF c.data_type IN ('jsonb', 'json') THEN
      expr := format('(%s)::%s', expr, c.data_type);
    END IF;
    EXECUTE format('UPDATE public.%I SET %I = %s WHERE %I::text LIKE ''%%chouraichi-seo.com%%''',
      c.table_name, c.column_name, expr, c.column_name);
  END LOOP;
END $$;
