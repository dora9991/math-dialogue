-- 毎日の1問・その3（2026-12-25 先生の希望「先生が誰が解いたか見られる一覧も作って」）：
--   先生（担当のクラス）・管理者が、クラスの 生徒ごとに「出した答え・正誤・出した時刻・回数」を 見る。
--   正誤は 答え合わせの 前でも 返す（先生の 画面は 既定で かくし、ボタンで 見る）。
--   生徒の 名前は 先生の画面と 同じ（番号・ニックネーム・暗号の 本名 name_enc。本名は 先生の 端末で もどす）。
-- 先に migration.sql・migration_2.sql が 入っていること。何回 流しても よい。

create or replace function kotsu.t_daily(p_token text, p_class uuid, p_from date, p_to date)
returns jsonb language plpgsql security definer set search_path to 'kotsu', 'extensions', 'public' as $$
declare
  t kotsu.users := kotsu._staff(p_token);
  c kotsu.classes;
  v_st jsonb;
  v_log jsonb;
begin
  if p_class is null or not kotsu._can_class(t, p_class) then perform kotsu._err('not_found'); end if;
  if p_from is null or p_to is null or p_to < p_from or p_to - p_from > 62 then perform kotsu._err('bad_daily'); end if;
  select * into c from kotsu.classes where id = p_class;
  with stu as materialized (
    select cs.user_id, cs.no, u.nick, u.login_id, u.name_enc
      from kotsu.class_students cs
      join kotsu.users u on u.id = cs.user_id and u.role = 'student' and u.active and u.org_id = t.org_id
     where cs.class_id = p_class
  )
  select
    (select coalesce(jsonb_agg(jsonb_build_object('id', stu.user_id, 'no', stu.no, 'nick', stu.nick, 'login', stu.login_id, 'name_enc', stu.name_enc)
              order by stu.no nulls last, stu.login_id), '[]'::jsonb) from stu),
    (select coalesce(jsonb_agg(jsonb_build_object('u', l.user_id, 'd', l.d, 'lv', l.lv, 'answer', l.answer, 'correct', l.correct,
              'at', l.answered_at, 'tries', l.tries) order by l.d, l.lv, l.user_id), '[]'::jsonb)
       from kotsu.daily_log l
      where l.user_id in (select stu.user_id from stu) and l.d between p_from and p_to and l.answered_at is not null)
  into v_st, v_log;
  return jsonb_build_object('ok', true, 'class', jsonb_build_object('id', c.id, 'name', c.name),
    'today', (now() at time zone 'Asia/Tokyo')::date, 'students', v_st, 'logs', v_log);
end $$;

grant execute on function kotsu.t_daily(text, uuid, date, date) to anon, authenticated;
