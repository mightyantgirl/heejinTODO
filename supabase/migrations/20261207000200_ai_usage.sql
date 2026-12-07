-- 5단계: AI 호출 횟수 기록 (1인당 하루 100회 제한용)
-- docs/SPEC.md 7장에 없던 테이블이라 사용자 확인을 받고 추가했다.

create table public.ai_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day     date not null,            -- 서울 기준 날짜
  count   int  not null default 0,
  primary key (user_id, day)
);

alter table public.ai_usage enable row level security;

-- 화면에서는 내 사용량을 읽기만 한다. 올리는 건 아래 함수만 한다.
create policy ai_usage_read_own on public.ai_usage
  for select to authenticated
  using (user_id = auth.uid());

grant select on public.ai_usage to authenticated;

-- 오늘 횟수를 1 올린다. 하루 100회를 넘으면 올리지 않고 false를 돌려준다.
-- 한도 값을 인자로 받지 않는다(사용자가 바꾸지 못하게).
create function public.consume_ai_quota()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user  uuid := auth.uid();
  v_day   date := (now() at time zone 'Asia/Seoul')::date;
  v_count int;
begin
  if v_user is null then
    return false;
  end if;

  insert into public.ai_usage as u (user_id, day, count)
  values (v_user, v_day, 1)
  on conflict (user_id, day) do update
    set count = u.count + 1
    where u.count < 100
  returning u.count into v_count;

  return v_count is not null;
end;
$$;

revoke execute on function public.consume_ai_quota() from public, anon;
grant execute on function public.consume_ai_quota() to authenticated;
