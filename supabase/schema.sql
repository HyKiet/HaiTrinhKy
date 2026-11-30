-- Bảng log thực nghiệm theo GDD mục 8 "Cấu trúc bảng telemetry_logs". Chạy một lần trong Supabase > SQL Editor.
-- Game (khóa anon) chỉ được GHI, không được ĐỌC: người chơi không xem được log của nhau.
-- Nhóm đọc dữ liệu bằng tài khoản Supabase của mình hoặc xuất CSV để phân tích.
-- Hợp đồng phía code: src/contracts/events.ts (TelemetryRow).

create table if not exists public.telemetry_logs (
  id               uuid        primary key,                 -- sinh tại máy người chơi: gửi lại không bị trùng
  session_code     text        not null,                    -- mã ẩn danh (?code=) hoặc mã tự sinh khi chơi tự do
  event_name       text        not null,
  activity_id      text,                                    -- null với sự kiện của cả phiên
  payload          jsonb       not null default '{}'::jsonb, -- loại lỗi, cấp gợi ý, thẻ chọn, thời gian thao tác
  client_timestamp timestamptz not null,
  synced           boolean     not null default true,
  -- MỞ RỘNG ngoài GDD:
  session_id       text        not null,                    -- một mã cho mỗi lần mở game
  received_at      timestamptz not null default now()       -- giờ server nhận, đối chiếu khi giờ máy lab sai
);

create index if not exists telemetry_logs_session_code_idx on public.telemetry_logs (session_code);
create index if not exists telemetry_logs_event_name_idx on public.telemetry_logs (event_name);

alter table public.telemetry_logs enable row level security;

drop policy if exists "game can insert telemetry" on public.telemetry_logs;
create policy "game can insert telemetry" on public.telemetry_logs
  for insert to anon
  with check (char_length(session_code) <= 32 and char_length(event_name) <= 40);

-- Bảng cũ "events" của bản prototype (trước 30/11/2026) không còn dùng. Có dữ liệu thử thì xuất CSV rồi mới xóa:
-- drop table if exists public.events;
