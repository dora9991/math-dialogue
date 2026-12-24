-- 毎日の1問（コツコツくん）：生徒ごとの「ためした・解けた・解説を見た」の記録と、学校ごとの人数。
-- 名前は持たない（users の id だけ）。生徒に返すのは「人数」と「自分の記録」だけ。
-- 本番に入れるのは、先生の了承のあと。→ 2026-12-25 了承をうけて 本番に 適用ずみ（migration 名 kotsu_daily_log）。

create table if not exists kotsu.daily_log (
  user_id   uuid not null references kotsu.users(id) on delete cascade,
  org_id    uuid not null references kotsu.orgs(id) on delete cascade,
  d         date not null,                                   -- 問題の日（日本時間）
  lv        smallint not null check (lv between 1 and 3),    -- 1 初級・2 中級・3 上級
  tries     integer not null default 0,                      -- 答えを入れた回数
  solved_at timestamptz,                                     -- 解けた（解説を見る前に正解）
  gaveup_at timestamptz,                                     -- 解けないまま解説を見た
  first_at  timestamptz not null default now(),
  primary key (user_id, d, lv)
);
create index if not exists daily_log_org_d on kotsu.daily_log (org_id, d);
alter table kotsu.daily_log enable row level security;
revoke all on kotsu.daily_log from anon, authenticated;

-- 学校（組織）ごと・日とレベルごとの人数と、自分の記録
create or replace function kotsu._daily_stats(p_org uuid, p_uid uuid, p_from date, p_to date)
returns jsonb language sql stable set search_path to 'kotsu', 'extensions', 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('d', x.d, 'lv', x.lv, 'solved', x.solved, 'tried', x.tried, 'mine', x.mine) order by x.d, x.lv), '[]'::jsonb)
  from (
    select l.d, l.lv,
           count(*) filter (where l.solved_at is not null) as solved,
           count(*) as tried,
           (select jsonb_build_object('tries', m.tries, 'solved', m.solved_at is not null, 'gaveup', m.gaveup_at is not null)
              from kotsu.daily_log m where m.user_id = p_uid and m.d = l.d and m.lv = l.lv) as mine
    from kotsu.daily_log l
    where l.org_id = p_org and l.d between p_from and p_to
    group by l.d, l.lv
  ) x
$$;
revoke execute on function kotsu._daily_stats(uuid, uuid, date, date) from public, anon, authenticated;

-- 答えを入れたとき（p_ev：'try' まちがい・'ok' 正解・'give' 解説を見た）
-- 答えと解き方は 問題の日の 3日後（日本時間）に 公開。公開日から あとの 正解は「解けた」に 数えない（late）。
create or replace function kotsu.s_daily_mark(p_token text, p_d date, p_lv integer, p_ev text)
returns jsonb language plpgsql security definer set search_path to 'kotsu', 'extensions', 'public' as $$
declare
  u kotsu.users := kotsu._who(p_token);
  today date := (now() at time zone 'Asia/Tokyo')::date;
  r kotsu.daily_log;
  k integer;
  late boolean := p_d <= today - 3;   -- 答えの 公開日（問題の日 + 3日）から あと
begin
  if u.role <> 'student' then perform kotsu._err('role'); end if;
  if p_d is null or p_d > today or p_d < today - 120 or p_lv is null or p_lv not between 1 and 3
     or p_ev is null or p_ev not in ('try', 'ok', 'give') then perform kotsu._err('bad_daily'); end if;
  if kotsu._rate_locked('daily:' || u.id, 300, interval '1 hour') then perform kotsu._err('rate'); end if;
  perform kotsu._rate_hit('daily:' || u.id, interval '1 hour');
  insert into kotsu.daily_log as l (user_id, org_id, d, lv, tries, solved_at, gaveup_at)
  values (u.id, u.org_id, p_d, p_lv,
          case when p_ev in ('try', 'ok') then 1 else 0 end,
          case when p_ev = 'ok' and not late then now() end,
          case when p_ev = 'give' then now() end)
  on conflict (user_id, d, lv) do update set
    tries     = l.tries + case when p_ev in ('try', 'ok') then 1 else 0 end,
    solved_at = case when p_ev = 'ok' and not late and l.solved_at is null and l.gaveup_at is null then now() else l.solved_at end,
    gaveup_at = case when p_ev = 'give' and l.solved_at is null and l.gaveup_at is null then now() else l.gaveup_at end
  returning * into r;
  if r.solved_at is not null then
    select count(*) into k from kotsu.daily_log
     where org_id = u.org_id and d = p_d and lv = p_lv and solved_at is not null and solved_at <= r.solved_at;
  end if;
  return jsonb_build_object('ok', true, 'solved', r.solved_at is not null, 'gaveup', r.gaveup_at is not null, 'tries', r.tries, 'late', late,
    'rank', k, 'stats', kotsu._daily_stats(u.org_id, u.id, p_d, p_d));
end $$;

-- 人数と自分の記録を読む（いちどに 63日まで）
create or replace function kotsu.s_daily_stats(p_token text, p_from date, p_to date)
returns jsonb language plpgsql security definer set search_path to 'kotsu', 'extensions', 'public' as $$
declare u kotsu.users := kotsu._who(p_token);
begin
  if u.role <> 'student' then perform kotsu._err('role'); end if;
  if p_from is null or p_to is null or p_to < p_from or p_to - p_from > 62 then perform kotsu._err('bad_daily'); end if;
  return jsonb_build_object('ok', true,
    'stats', kotsu._daily_stats(u.org_id, u.id, p_from, p_to),
    'students', (select count(*) from kotsu.users where org_id = u.org_id and role = 'student' and active));
end $$;

grant execute on function kotsu.s_daily_mark(text, date, integer, text) to anon, authenticated;
grant execute on function kotsu.s_daily_stats(text, date, date) to anon, authenticated;
