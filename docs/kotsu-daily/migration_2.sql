-- 毎日の1問・その2（2026-12-25 先生の希望）：
--   「正解かどうかは、3日後の答え合わせの時に正誤が出るようにして欲しい。それまでは、入力した答えを変えられるようにもして欲しい。」
-- しくみ：
--   ・答え合わせの日（問題の日 + 3日、日本時間）の 前の日までは、生徒は 答えを 出す／何回でも 変えられる。正誤は 誰にも 返さない（本人にも）。
--   ・答え合わせの日から：答えは 固定（変えられない）。正解した人数と 本人の 正誤を 返す。
--   ・正誤は 端末で 判定して 送る（p_ok）。答えの 文字（p_ans）も しまう（別の 端末でも 自分の答えが 見られるように）。
--   ・前の しくみ（その1：すぐ 判定）の 正解は「正解の 答えを 出した」に 読みかえる（答えの 文字は ない）。
-- 先に migration.sql（その1）が 入っていること。何回 流しても よい。
-- 2026-12-25 先生の「公開して」をうけて 本番に 適用ずみ（migration 名 kotsu_daily_answer_check）。

alter table kotsu.daily_log add column if not exists answer text;          -- 出した答え（生徒が 入れた まま）
alter table kotsu.daily_log add column if not exists correct boolean;      -- その答えが 正解か（端末で 判定）
alter table kotsu.daily_log add column if not exists answered_at timestamptz;  -- 最後に 答えを 出した／変えた 時刻

update kotsu.daily_log set correct = true, answered_at = solved_at
 where solved_at is not null and answered_at is null;

-- その1 の「すぐ 判定」は もう 使わない
drop function if exists kotsu.s_daily_mark(text, date, integer, text);

-- 学校（組織）ごと・日とレベルごとの人数と、自分の記録。正解の 人数と 自分の 正誤は 答え合わせの日から だけ。
create or replace function kotsu._daily_stats(p_org uuid, p_uid uuid, p_from date, p_to date)
returns jsonb language sql stable set search_path to 'kotsu', 'extensions', 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'd', x.d, 'lv', x.lv, 'open', x.open,
           'answered', x.answered,
           'correct', case when x.open then x.correct end,
           'solved', case when x.open then x.correct else 0 end,   -- 前の 版の 画面 むけ（読みこみ直す までの あいだ）
           'tried', x.answered,
           'mine', x.mine) order by x.d, x.lv), '[]'::jsonb)
  from (
    select l.d, l.lv,
           l.d <= (now() at time zone 'Asia/Tokyo')::date - 3 as open,
           count(*) filter (where l.answered_at is not null) as answered,
           count(*) filter (where l.answered_at is not null and l.correct) as correct,
           (select jsonb_build_object('answer', m.answer, 'at', m.answered_at, 'tries', m.tries,
                     'correct', case when l.d <= (now() at time zone 'Asia/Tokyo')::date - 3 then m.correct end)
              from kotsu.daily_log m
             where m.user_id = p_uid and m.d = l.d and m.lv = l.lv and m.answered_at is not null) as mine
    from kotsu.daily_log l
    where l.org_id = p_org and l.d between p_from and p_to
    group by l.d, l.lv
  ) x
$$;
revoke execute on function kotsu._daily_stats(uuid, uuid, date, date) from public, anon, authenticated;

-- 答えを 出す／変える（答え合わせの日から あとは 変えられない：locked）
create or replace function kotsu.s_daily_answer(p_token text, p_d date, p_lv integer, p_ans text, p_ok boolean)
returns jsonb language plpgsql security definer set search_path to 'kotsu', 'extensions', 'public' as $$
declare
  u kotsu.users := kotsu._who(p_token);
  today date := (now() at time zone 'Asia/Tokyo')::date;
  r kotsu.daily_log;
begin
  if u.role <> 'student' then perform kotsu._err('role'); end if;
  if p_d is null or p_d > today or p_d < today - 120 or p_lv is null or p_lv not between 1 and 3
     or p_ans is null or length(btrim(p_ans)) = 0 or length(p_ans) > 60 or p_ok is null then perform kotsu._err('bad_daily'); end if;
  if p_d <= today - 3 then
    return jsonb_build_object('ok', true, 'locked', true, 'stats', kotsu._daily_stats(u.org_id, u.id, p_d, p_d));
  end if;
  if kotsu._rate_locked('daily:' || u.id, 300, interval '1 hour') then perform kotsu._err('rate'); end if;
  perform kotsu._rate_hit('daily:' || u.id, interval '1 hour');
  insert into kotsu.daily_log as l (user_id, org_id, d, lv, tries, answer, correct, answered_at)
  values (u.id, u.org_id, p_d, p_lv, 1, btrim(p_ans), p_ok, now())
  on conflict (user_id, d, lv) do update set
    tries = l.tries + 1, answer = excluded.answer, correct = excluded.correct, answered_at = excluded.answered_at
  returning * into r;
  return jsonb_build_object('ok', true, 'locked', false, 'at', r.answered_at, 'tries', r.tries,
    'stats', kotsu._daily_stats(u.org_id, u.id, p_d, p_d));
end $$;

grant execute on function kotsu.s_daily_answer(text, date, integer, text, boolean) to anon, authenticated;
-- s_daily_stats（その1）は そのまま（中で _daily_stats を 呼ぶ）
