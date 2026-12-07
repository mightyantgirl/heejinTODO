-- 테이블 접근 권한(GRANT). 이 프로젝트는 새 테이블에 권한을 자동으로 주지 않는다.
-- 로그인한 사용자(authenticated)에게만 주고, 어떤 행을 볼 수 있는지는 RLS가 정한다.
-- 로그인 안 한 사용자(anon)에게는 아무 권한도 주지 않는다.

grant select, insert, update, delete on public.tasks          to authenticated;
grant select, insert, update, delete on public.task_types     to authenticated;
grant select, insert, update, delete on public.task_links     to authenticated;
grant select, insert, update, delete on public.ai_corrections to authenticated;
grant select, insert, update, delete on public.user_settings  to authenticated;

-- task_events는 읽기만. 기록은 트리거만 한다.
grant select on public.task_events to authenticated;
