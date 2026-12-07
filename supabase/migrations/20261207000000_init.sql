-- 2단계: 테이블, RLS, 트리거, 가입 시 기본 데이터 (docs/SPEC.md 7장)
-- 모든 테이블은 "user_id = auth.uid()"인 행만 읽고 쓸 수 있다.

-- ---------------------------------------------------------------
-- 1. enum
-- ---------------------------------------------------------------
create type public.task_status as enum ('todo', 'doing', 'confirming', 'confirmed', 'done');
create type public.task_source as enum ('manual', 'ai');

-- ---------------------------------------------------------------
-- 2. 테이블
-- ---------------------------------------------------------------
create table public.task_types (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 30),
  color      text not null default 'grey'
             check (color in ('yellow','purple','green','teal','blue','pink','orange','grey')),
  sort_order int  not null default 0,
  created_at timestamptz not null default now()
);

create table public.tasks (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title             text not null check (char_length(title) between 1 and 200),
  status            public.task_status not null default 'todo',
  priority          smallint not null default 3 check (priority between 1 and 4),
  type_id           uuid references public.task_types (id) on delete set null,
  start_date        date,
  due_date          date,
  memo              text,
  source            public.task_source not null default 'manual',
  raw_input         text,
  sort_order        double precision not null default 0,
  status_changed_at timestamptz not null default now(),
  done_at           timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  deleted_at        timestamptz
);

create table public.task_links (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  task_id    uuid not null references public.tasks (id) on delete cascade,
  url        text not null,
  title      text,
  created_at timestamptz not null default now()
);

create table public.task_events (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  task_id     uuid not null references public.tasks (id) on delete cascade,
  from_status public.task_status,           -- 새로 만든 업무는 null
  to_status   public.task_status not null,
  created_at  timestamptz not null default now()
);

create table public.ai_corrections (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  task_id      uuid not null references public.tasks (id) on delete cascade,
  raw_input    text not null,
  ai_output    jsonb not null,
  final_output jsonb not null,
  created_at   timestamptz not null default now()
);

create table public.user_settings (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  accent     text not null default 'blue'
             check (accent in ('blue','purple','green','teal','pink','orange','graphite')),
  theme      text not null default 'system' check (theme in ('system','light','dark')),
  view_mode  text not null default 'list'   check (view_mode in ('list','sections')),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- 3. 인덱스
-- ---------------------------------------------------------------
create index tasks_user_status_idx on public.tasks (user_id, status) where deleted_at is null;
create index tasks_user_due_idx    on public.tasks (user_id, due_date) where deleted_at is null;
create index tasks_type_idx        on public.tasks (type_id);
create index task_types_user_idx   on public.task_types (user_id, sort_order);
create index task_links_task_idx   on public.task_links (task_id);
create index task_events_task_idx  on public.task_events (task_id, created_at);
create index ai_corrections_user_idx on public.ai_corrections (user_id, created_at);

-- ---------------------------------------------------------------
-- 4. RLS: 켜고, 본인 행만 허용
--    남의 업무·유형에 내 행을 붙이지 못하게 with check에서 소유자도 확인한다.
-- ---------------------------------------------------------------
alter table public.task_types     enable row level security;
alter table public.tasks          enable row level security;
alter table public.task_links     enable row level security;
alter table public.task_events    enable row level security;
alter table public.ai_corrections enable row level security;
alter table public.user_settings  enable row level security;

create policy task_types_own on public.task_types
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy tasks_own on public.tasks
  for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and (type_id is null
         or exists (select 1 from public.task_types t
                    where t.id = type_id and t.user_id = auth.uid()))
  );

create policy task_links_own on public.task_links
  for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.tasks t
                where t.id = task_id and t.user_id = auth.uid())
  );

create policy ai_corrections_own on public.ai_corrections
  for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.tasks t
                where t.id = task_id and t.user_id = auth.uid())
  );

create policy user_settings_own on public.user_settings
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- task_events는 읽기만 허용. 기록은 아래 트리거만 한다.
create policy task_events_read_own on public.task_events
  for select to authenticated
  using (user_id = auth.uid());

-- ---------------------------------------------------------------
-- 5. tasks 트리거: 시각 칸 자동 관리 + 상태 이력 기록
-- ---------------------------------------------------------------
create function public.tasks_before_write()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();

  if tg_op = 'INSERT' then
    new.status_changed_at = now();
    new.done_at = case when new.status = 'done' then now() else null end;
  elsif new.status is distinct from old.status then
    new.status_changed_at = now();
    new.done_at = case when new.status = 'done' then now() else null end;
  end if;

  return new;
end;
$$;

create trigger tasks_before_write
  before insert or update on public.tasks
  for each row execute function public.tasks_before_write();

create function public.tasks_log_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.task_events (user_id, task_id, from_status, to_status)
    values (new.user_id, new.id, null, new.status);
  elsif new.status is distinct from old.status then
    insert into public.task_events (user_id, task_id, from_status, to_status)
    values (new.user_id, new.id, old.status, new.status);
  end if;
  return null;
end;
$$;

create trigger tasks_log_status
  after insert or update on public.tasks
  for each row execute function public.tasks_log_status();

-- ---------------------------------------------------------------
-- 6. 가입하면 기본 유형 7개 + 설정 한 줄 자동 생성
-- ---------------------------------------------------------------
create function public.seed_user_defaults(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.user_settings (user_id) values (p_user_id)
  on conflict (user_id) do nothing;

  if not exists (select 1 from public.task_types where user_id = p_user_id) then
    insert into public.task_types (user_id, name, color, sort_order) values
      (p_user_id, '월이벤트',   'yellow', 1),
      (p_user_id, '팝업',       'purple', 2),
      (p_user_id, '상시',       'green',  3),
      (p_user_id, '돌발',       'orange', 4),
      (p_user_id, '통합시스템', 'blue',   5),
      (p_user_id, '워드프레스', 'teal',   6),
      (p_user_id, '기타',       'grey',   7);
  end if;
end;
$$;

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.seed_user_defaults(new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 이미 가입한 계정이 있으면 같은 기본값을 채운다.
select public.seed_user_defaults(id) from auth.users;

-- 시드 함수는 화면(API)에서 직접 부를 수 없게 막는다.
revoke execute on function public.seed_user_defaults(uuid) from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
