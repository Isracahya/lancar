-- Skema awal. Semua waktu disimpan sebagai epoch milidetik (INTEGER), semua uang dalam rupiah (INTEGER).


CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  email_verified_at INTEGER,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  goal TEXT,
  level INTEGER NOT NULL DEFAULT 0,
  role TEXT NOT NULL DEFAULT 'learner' CHECK (role IN ('learner', 'reviewer', 'admin')),
  failed_logins INTEGER NOT NULL DEFAULT 0,
  locked_until INTEGER,
  marketing_opt_in INTEGER NOT NULL DEFAULT 0,
  terms_version TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  deleted_at INTEGER
);

CREATE TABLE sessions (
  id_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  device_id TEXT NOT NULL,
  ip TEXT,
  user_agent TEXT,
  created_at INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX sessions_user ON sessions(user_id);

CREATE TABLE devices (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label TEXT,
  trusted_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE INDEX devices_user ON devices(user_id);

-- Token sekali pakai: verifikasi email, reset sandi, OTP perangkat baru, OTP aksi sensitif.
CREATE TABLE one_time_codes (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  purpose TEXT NOT NULL CHECK (purpose IN ('verify_email', 'reset_password', 'new_device', 'sensitive')),
  code_hash TEXT NOT NULL,
  device_id TEXT,
  attempts INTEGER NOT NULL DEFAULT 0,
  expires_at INTEGER NOT NULL,
  used_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE INDEX otc_user ON one_time_codes(user_id, purpose);

CREATE TABLE plans (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price_normal INTEGER NOT NULL,
  price_promo INTEGER,
  period_days INTEGER,
  quota_call_min INTEGER NOT NULL DEFAULT 0,
  quota_pron_min INTEGER NOT NULL DEFAULT 0,
  quota_essays INTEGER NOT NULL DEFAULT 0,
  quota_fast_min INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1
);

INSERT INTO plans VALUES
  ('free',    'Gratis',             0,     NULL,  NULL, 5,   0,  0,  1,  1),
  ('premium', 'Premium',            55900, 39000, 30,   60,  15, 8,  0,  1),
  ('ai_exam', 'Ngobrol AI + Ujian', 93900, 74900, 30,   120, 40, 25, 0,  1),
  ('fast20',  'Top-up telepon cepat 20 menit', 25900, NULL, NULL, 0, 0, 0, 20, 1);

CREATE TABLE subscriptions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL REFERENCES plans(id),
  payment_id TEXT,
  starts_at INTEGER NOT NULL,
  ends_at INTEGER NOT NULL,
  reminder_sent_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE INDEX subs_user ON subscriptions(user_id, ends_at);

CREATE TABLE payments (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL REFERENCES users(id),
  plan_id TEXT NOT NULL REFERENCES plans(id),
  amount INTEGER NOT NULL,
  method TEXT,
  status TEXT NOT NULL CHECK (status IN ('pending', 'paid', 'failed', 'expired', 'refunded')),
  gateway_ref TEXT,
  is_first_purchase INTEGER NOT NULL DEFAULT 0,
  paid_at INTEGER,
  refunded_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE INDEX payments_user ON payments(user_id);

-- Setiap notifikasi webhook dicatat sekali; dipakai agar tidak diproses dua kali.
CREATE TABLE payment_events (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL,
  status TEXT NOT NULL,
  raw TEXT NOT NULL,
  received_at INTEGER NOT NULL,
  UNIQUE (order_id, status)
);

CREATE TABLE quotas (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  period TEXT NOT NULL,            -- 'YYYY-MM' atau 'lifetime' untuk paket gratis
  kind TEXT NOT NULL CHECK (kind IN ('call_sec', 'pron_sec', 'essays', 'fast_sec')),
  granted INTEGER NOT NULL,
  used INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, period, kind)
);

CREATE TABLE usage_events (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  kind TEXT NOT NULL,
  amount INTEGER NOT NULL DEFAULT 0,
  cost_micro_usd INTEGER NOT NULL DEFAULT 0,
  meta TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX usage_kind_time ON usage_events(kind, created_at);

CREATE TABLE content_items (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('lesson', 'scenario', 'question', 'placement_set', 'levelup_set')),
  level INTEGER,
  unit INTEGER,
  position INTEGER,
  title TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('draft', 'reviewed', 'ready', 'published', 'rejected')),
  version INTEGER NOT NULL DEFAULT 1,
  body TEXT NOT NULL,
  review_note TEXT,
  reviewed_by TEXT REFERENCES users(id),
  updated_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX content_lookup ON content_items(kind, level, unit, position);

-- Tes level. Urutan soal dan kunci jawaban hanya ada di server.
CREATE TABLE test_attempts (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('placement', 'levelup')),
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  anon_hash TEXT,                  -- hash token cookie untuk tes tanpa akun
  set_id TEXT NOT NULL,
  question_ids TEXT NOT NULL,      -- JSON array urutan soal
  skipped_skills TEXT NOT NULL DEFAULT '[]',
  answers TEXT NOT NULL DEFAULT '{}',
  speaking TEXT NOT NULL DEFAULT '{}',
  position INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('in_progress', 'finished', 'abandoned')),
  result TEXT,
  started_at INTEGER NOT NULL,
  finished_at INTEGER
);
CREATE INDEX attempts_user ON test_attempts(user_id, kind);
CREATE INDEX attempts_anon ON test_attempts(anon_hash);

CREATE TABLE certificates (
  code TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  attempt_id TEXT NOT NULL REFERENCES test_attempts(id),
  kind TEXT NOT NULL CHECK (kind IN ('placement', 'levelup')),
  name TEXT NOT NULL,
  level INTEGER NOT NULL,
  cefr TEXT NOT NULL,
  skills TEXT NOT NULL,
  issued_at INTEGER NOT NULL,
  revoked_at INTEGER
);
CREATE INDEX certs_user ON certificates(user_id);

CREATE TABLE attempts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content_id TEXT NOT NULL,
  stage INTEGER,
  score REAL,
  detail TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX lesson_attempts_user ON attempts(user_id, content_id);

CREATE TABLE scores (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  skill TEXT NOT NULL,
  score REAL NOT NULL,
  source TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX scores_user ON scores(user_id, skill, created_at);

CREATE TABLE srs_cards (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  term TEXT NOT NULL,
  meaning TEXT NOT NULL,
  example TEXT,
  ease REAL NOT NULL DEFAULT 2.5,
  interval_days INTEGER NOT NULL DEFAULT 0,
  due_at INTEGER NOT NULL,
  reps INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, term)
);

CREATE TABLE coach_reports (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  week TEXT NOT NULL,
  body TEXT NOT NULL,
  sent_at INTEGER,
  created_at INTEGER NOT NULL,
  UNIQUE (user_id, week)
);

CREATE TABLE waitlist (
  email TEXT PRIMARY KEY COLLATE NOCASE,
  source TEXT,
  created_at INTEGER NOT NULL
);

CREATE TABLE analytics_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  user_id TEXT,
  anon_id TEXT,
  props TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX analytics_name_time ON analytics_events(name, created_at);

CREATE TABLE audit_logs (
  id TEXT PRIMARY KEY,
  actor_id TEXT,
  action TEXT NOT NULL,
  target TEXT,
  ip TEXT,
  meta TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX audit_time ON audit_logs(created_at);
