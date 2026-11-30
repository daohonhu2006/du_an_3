-- ============================================================================
-- CÀI ĐẶT ĐỒNG BỘ TỨC THÌ (SUPABASE) CHO TRANG BIO ĐÀO HỒ NHƯ (DỰ ÁN 3)
-- Hướng dẫn: Copy toàn bộ nội dung này -> Dán vào Supabase SQL Editor -> Bấm RUN
-- ============================================================================

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.bio_state (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.bio_secrets (
  id text primary key,
  pin_hash text not null
);

-- Mật khẩu chủ trang mặc định ban đầu: SHA-256 của "03012006"
-- (Sau này bạn có thể đổi mật khẩu mới ngay trong giao diện "✏️ Sửa" trên web)
insert into public.bio_secrets (id, pin_hash)
values ('owner', 'eff8812b7de82e438dea4b0d95925569b3e3783f75d1e327fe35f4cdc77a1e33')
on conflict (id) do nothing;

-- Bật bảo mật RLS:
-- 1) Khách bên ngoài CHỈ được ĐỌC bio_state (tuyệt đối không sửa/xóa trực tiếp được)
-- 2) Bảng bio_secrets chứa mã băm mật khẩu bị khóa hoàn toàn từ bên ngoài
alter table public.bio_state enable row level security;
alter table public.bio_secrets enable row level security;

drop policy if exists "Public read bio_state" on public.bio_state;
create policy "Public read bio_state"
  on public.bio_state
  for select
  to anon, authenticated
  using (true);

revoke all on table public.bio_secrets from anon, authenticated;
revoke insert, update, delete on table public.bio_state from anon, authenticated;
grant select on table public.bio_state to anon, authenticated;

-- Hàm kiểm tra mật khẩu chủ trang khi mở ?edit=1
create or replace function public.verify_bio_pin(p_pin text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_expected text;
  v_actual text;
begin
  select pin_hash into v_expected from public.bio_secrets where id = 'owner';
  v_actual := encode(extensions.digest(convert_to(coalesce(p_pin, ''), 'UTF8'), 'sha256'), 'hex');
  return v_expected is not null and v_actual = v_expected;
end;
$$;

-- Hàm lưu & đồng bộ ngay lập tức cho điện thoại, máy tính và khách xem
create or replace function public.save_bio_config(p_pin text, p_data jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_expected text;
  v_actual text;
  v_now timestamptz := now();
begin
  select pin_hash into v_expected from public.bio_secrets where id = 'owner';
  v_actual := encode(extensions.digest(convert_to(coalesce(p_pin, ''), 'UTF8'), 'sha256'), 'hex');
  if v_expected is null or v_actual <> v_expected then
    raise exception 'INVALID_OWNER_PIN' using errcode = '42501';
  end if;

  insert into public.bio_state (id, data, updated_at)
  values ('main', coalesce(p_data, '{}'::jsonb), v_now)
  on conflict (id) do update
    set data = excluded.data,
        updated_at = v_now;

  return jsonb_build_object('ok', true, 'updated_at', v_now);
end;
$$;

-- Hàm đổi mật khẩu chủ trang trực tiếp từ giao diện sửa
create or replace function public.change_bio_pin(p_old_pin text, p_new_pin text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_expected text;
  v_actual text;
  v_new_clean text := trim(coalesce(p_new_pin, ''));
begin
  if length(v_new_clean) < 4 then
    raise exception 'PIN_TOO_SHORT' using errcode = '22023';
  end if;
  select pin_hash into v_expected from public.bio_secrets where id = 'owner';
  v_actual := encode(extensions.digest(convert_to(coalesce(p_old_pin, ''), 'UTF8'), 'sha256'), 'hex');
  if v_expected is null or v_actual <> v_expected then
    raise exception 'INVALID_OWNER_PIN' using errcode = '42501';
  end if;

  update public.bio_secrets
     set pin_hash = encode(extensions.digest(convert_to(v_new_clean, 'UTF8'), 'sha256'), 'hex')
   where id = 'owner';
  return true;
end;
$$;

revoke all on function public.verify_bio_pin(text) from public;
revoke all on function public.save_bio_config(text, jsonb) from public;
revoke all on function public.change_bio_pin(text, text) from public;
grant execute on function public.verify_bio_pin(text) to anon, authenticated;
grant execute on function public.save_bio_config(text, jsonb) to anon, authenticated;
grant execute on function public.change_bio_pin(text, text) to anon, authenticated;
