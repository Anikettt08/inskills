-- inSkills AI-Leaderboard: 24 entities + RejectionLog. Text PKs: <entity>-<short_uuid>.
create or replace function new_id(prefix text) returns text language sql as
$$ select prefix || '-' || substr(replace(gen_random_uuid()::text,'-',''),1,6) $$;

create table framework (
  framework_id text primary key, name text not null, version text, effective_from date, notes text,
  created_at timestamptz default now(), created_by text);
create table framework_config (
  framework_id text references framework on delete restrict, key text not null, value text not null,
  created_at timestamptz default now(), created_by text, primary key (framework_id, key));
create table facilitator (
  facilitator_id text primary key default new_id('FAC'), name text not null, email text unique not null,
  created_at timestamptz default now(), created_by text);
create table batch (
  batch_id text primary key default new_id('BAT'), name text not null, cohort_year int,
  facilitator_id text references facilitator, created_at timestamptz default now(), created_by text);
create table student (
  student_id text primary key default new_id('STU'), name text not null,
  academic_course_code text, academic_course_name text, cohort_year int,
  email text unique not null check (email ~* '@inspiria\.edu\.in$'),
  batch_id text references batch, dob date,
  is_minor boolean default false,  -- computed (<18) by trg_student_minor
  active boolean default true,
  consent_l1_capture boolean default true, consent_l2_leaderboard boolean default true,
  consent_l3_peer boolean default false, consent_l4_inference boolean default false,
  consent_verified_at timestamptz, consent_verifier text,
  created_at timestamptz default now(), created_by text);
create table course (
  course_id text primary key default new_id('CRS'), name text not null,
  batch_id text references batch, framework_id text not null references framework,
  start_date date, end_date date, semester_no int check (semester_no between 1 and 4),
  status text default 'active' check (status in ('active','closed')),
  created_at timestamptz default now(), created_by text);
create table module (
  module_id text primary key default new_id('MOD'), course_id text references course,
  sequence_no int check (sequence_no in (1,2,3)), name text, expected_session_count int,
  status text default 'active' check (status in ('active','closed')),
  created_at timestamptz default now(), created_by text);
create table session (
  session_id text primary key default new_id('SES'), course_id text references course,
  module_id text references module,
  type text not null check (type in ('orientation','regular','extra')),
  date date, facilitator_id text references facilitator, activity_name text, sequence_no int,
  qr_token text unique, qr_expires_at timestamptz,
  created_at timestamptz default now(), created_by text,
  -- only regular sessions belong to a module
  check ((type = 'regular') = (module_id is not null)));
create table attendance_event (
  event_id text primary key default new_id('ATT'), session_id text references session,
  student_id text references student, present boolean default true,
  created_at timestamptz default now(), created_by text, unique (session_id, student_id));
create table role_assignment (
  assignment_id text primary key default new_id('RAS'), session_id text references session,
  student_id text references student, role_code text not null check (role_code in ('SL','AF','SR','TL','LF')),
  created_at timestamptz default now(), created_by text, unique (session_id, student_id, role_code));
create table role_performance (
  performance_id text primary key default new_id('RPF'), session_id text references session,
  student_id text references student, role_code text, peer_rating numeric(2,1) check (peer_rating between 1 and 5),
  rating_count int default 0, facilitator_override boolean default false,
  created_at timestamptz default now(), created_by text, unique (session_id, student_id, role_code));
create table project_score (
  project_id text primary key default new_id('PRJ'), course_id text references course,
  student_id text references student, score numeric check (score between 0 and 100), notes text,
  created_at timestamptz default now(), created_by text, unique (course_id, student_id));
create table peer_rating (
  rating_id text primary key default new_id('PRT'), session_id text references session,
  rater_student_id text references student, rated_student_id text references student,
  rated_role text, rating int check (rating between 1 and 5),
  created_at timestamptz default now(), created_by text,
  unique (session_id, rater_student_id, rated_student_id, rated_role));
create table reflection (
  reflection_id text primary key default new_id('REF'), session_id text references session,
  student_id text references student, prompt_id text, text text,
  created_at timestamptz default now(), created_by text);
create table facilitator_remark (
  remark_id text primary key default new_id('RMK'), session_id text references session,
  student_id text references student, remark text check (char_length(remark) <= 500),
  kind text check (kind in ('standout','concern')), created_at timestamptz default now(), created_by text);
create table facilitator_session_note (
  note_id text primary key default new_id('NOT'), session_id text references session,
  student_id text references student,
  participation int check (participation between 1 and 5), presentation_progress int check (presentation_progress between 1 and 5),
  willingness int check (willingness between 1 and 5), creativity int check (creativity between 1 and 5),
  standout_growth boolean default false, standout_comment text,
  created_at timestamptz default now(), created_by text, unique (session_id, student_id));
create table module_progress (
  progress_id text primary key default new_id('MPR'), module_id text references module,
  student_id text references student, score numeric check (score between 0 and 50),
  captured_at timestamptz default now(), notes text, created_at timestamptz default now(), created_by text,
  unique (module_id, student_id));
create table final_entry (
  final_id text primary key default new_id('FIN'), course_id text references course,
  student_id text references student,
  leadership_traits numeric check (leadership_traits between 0 and 34),
  proactiveness numeric check (proactiveness between 0 and 33),
  initiative numeric check (initiative between 0 and 33),
  created_at timestamptz default now(), created_by text, unique (course_id, student_id));
create table discretionary (
  discretionary_id text primary key default new_id('DIS'), course_id text references course,
  student_id text references student, score numeric check (score between 0 and 100), notes text,
  created_at timestamptz default now(), created_by text, unique (course_id, student_id));
-- Y2 only: 20 LQA (0-10) + 19 SIG sub-criteria = 39 columns. NOTE: glossary says SIG = 4x5 = 20; confirm with Geetanjali.
do $$ declare cols text := ''; i int; begin
  for i in 1..20 loop cols := cols || format(', lqa_%s numeric check (lqa_%s between 0 and 10)', lpad(i::text,2,'0'), lpad(i::text,2,'0')); end loop;
  for i in 1..19 loop cols := cols || format(', sig_%s numeric check (sig_%s between 0 and 10)', lpad(i::text,2,'0'), lpad(i::text,2,'0')); end loop;
  execute 'create table special_assessment (sa_id text primary key default new_id(''SPA''), course_id text references course, student_id text references student'
    || cols || ', created_at timestamptz default now(), created_by text, unique (course_id, student_id))';
end $$;
create table leaderboard_point (
  point_id text primary key default new_id('PNT'), student_id text references student,
  course_id text references course, session_id text references session,
  points numeric not null, rule_code text not null, reason_text text not null,
  created_at timestamptz default now(), created_by text);
create index on leaderboard_point (course_id, student_id);
create table tier (
  tier_id text primary key default new_id('TIR'), student_id text references student,
  course_id text references course, framework_id text, actual_max_obtainable numeric,
  pots_breakdown jsonb, grand_total numeric, percentage numeric,
  tier text check (tier in ('Diamond','Gold','Silver','Bronze','Participation')),
  closed_at timestamptz default now(), created_at timestamptz default now(), created_by text,
  unique (course_id, student_id));
create table internship_outcome (
  outcome_id text primary key default new_id('OUT'), student_id text references student,
  outcome text check (outcome in ('secured','not_secured')), company text, role_title text, year int,
  created_at timestamptz default now(), created_by text);
create table consent_audit (
  audit_id text primary key default new_id('AUD'), student_id text references student,
  layer text check (layer in ('L1','L2','L3','L4','verification')), granted boolean,
  actor text, timestamp timestamptz default now(), note text);
create table rejection_log (
  id text primary key default new_id('REJ'), student_id text, layer text, attempted_table text,
  reason text, created_at timestamptz default now());
create table contestation (  -- Test 8: 'I Disagree' on an L4 insight; 7-day SLA
  contestation_id text primary key default new_id('CON'), student_id text references student,
  insight_ref text, status text default 'open' check (status in ('open','resolved')),
  due_at timestamptz default now() + interval '7 days', created_at timestamptz default now());

create function student_set_minor() returns trigger language plpgsql as $$
begin new.is_minor := new.dob is not null and new.dob > (current_date - interval '18 years'); return new; end $$;
create trigger trg_student_minor before insert or update of dob on student for each row execute function student_set_minor();

-- Test 3: framework_id on a course is immutable
create function course_framework_immutable() returns trigger language plpgsql as $$
begin if new.framework_id <> old.framework_id then
  raise exception 'Course.framework_id is immutable after creation'; end if; return new; end $$;
create trigger trg_course_framework before update on course for each row execute function course_framework_immutable();

-- ConsentAudit is append-only
create function consent_audit_append_only() returns trigger language plpgsql as $$
begin raise exception 'consent_audit is append-only'; end $$;
create trigger trg_consent_audit before update or delete on consent_audit for each row execute function consent_audit_append_only();

-- Test 2: consent gate. Call before every capture write; logs to rejection_log and returns false on reject.
create function enforce_consent_gate(p_student text, p_layer text, p_table text) returns boolean language plpgsql as $$
declare s student%rowtype; ok boolean;
begin
  select * into s from student where student_id = p_student;
  ok := s.consent_verified_at is not null and s.consent_l1_capture
    and case p_layer when 'L3' then s.consent_l3_peer when 'L4' then s.consent_l4_inference else true end;
  if not ok then insert into rejection_log(student_id, layer, attempted_table, reason)
    values (p_student, p_layer, p_table, case when s.consent_verified_at is null then 'consent not verified' else 'layer not granted' end); end if;
  return ok;
end $$;

-- Every consent toggle is audited; withdrawing L3 purges that student's raw ratings on open courses
create function on_consent_change() returns trigger language plpgsql as $$
begin
  if new.consent_l1_capture is distinct from old.consent_l1_capture then insert into consent_audit(student_id,layer,granted,actor) values (new.student_id,'L1',new.consent_l1_capture,current_user); end if;
  if new.consent_l2_leaderboard is distinct from old.consent_l2_leaderboard then insert into consent_audit(student_id,layer,granted,actor) values (new.student_id,'L2',new.consent_l2_leaderboard,current_user); end if;
  if new.consent_l3_peer is distinct from old.consent_l3_peer then
    insert into consent_audit(student_id,layer,granted,actor) values (new.student_id,'L3',new.consent_l3_peer,current_user);
    if not new.consent_l3_peer then
      delete from peer_rating pr using session se, course c
       where pr.session_id = se.session_id and se.course_id = c.course_id and c.status = 'active'
         and (pr.rater_student_id = new.student_id or pr.rated_student_id = new.student_id);
    end if;
  end if;
  if new.consent_l4_inference is distinct from old.consent_l4_inference then insert into consent_audit(student_id,layer,granted,actor) values (new.student_id,'L4',new.consent_l4_inference,current_user); end if;
  if new.consent_verified_at is distinct from old.consent_verified_at then insert into consent_audit(student_id,layer,granted,actor,note) values (new.student_id,'verification',new.consent_verified_at is not null,coalesce(new.consent_verifier,current_user),'inskills-consent-v1.0'); end if;
  return new;
end $$;
create trigger trg_consent_change after update on student for each row execute function on_consent_change();

-- closeCourse: writes tiers, THEN purges raw PeerRating, then locks the course. One transaction, so a failure loses nothing.
-- p_tiers comes from lib/scoring (computeScore): [{student_id, framework_id, actual_max_obtainable, pots_breakdown, grand_total, percentage, tier}]
create function close_course(p_course text, p_tiers jsonb) returns void language plpgsql as $$
begin
  if (select status from course where course_id = p_course) = 'closed' then raise exception 'course already closed'; end if;
  insert into tier(student_id, course_id, framework_id, actual_max_obtainable, pots_breakdown, grand_total, percentage, tier)
    select t->>'student_id', p_course, t->>'framework_id', (t->>'actual_max_obtainable')::numeric,
           t->'pots_breakdown', (t->>'grand_total')::numeric, (t->>'percentage')::numeric, t->>'tier'
      from jsonb_array_elements(p_tiers) t;
  delete from peer_rating pr using session se where pr.session_id = se.session_id and se.course_id = p_course;
  update course set status = 'closed' where course_id = p_course;
  update module set status = 'closed' where course_id = p_course;
end $$;

-- RLS on with no policies = locked to the service role until role policies are added.
do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table %I enable row level security', t); end loop; end $$;
