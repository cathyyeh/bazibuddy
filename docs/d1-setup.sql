-- 八字 Buddy：在 Cloudflare D1 網頁主控台一次貼上執行（空資料庫才使用）。
-- 內容 = drizzle/0000–0008，並登記為已套用，之後 wrangler d1 migrations apply 不會重複執行。
CREATE TABLE IF NOT EXISTS d1_migrations(
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 name TEXT UNIQUE,
 applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 0000_journal.sql
CREATE TABLE readings (
 owner_id TEXT NOT NULL,
 id TEXT NOT NULL,
 session_id TEXT NOT NULL,
 chart TEXT NOT NULL,
 question TEXT NOT NULL,
 answer TEXT NOT NULL,
 year INTEGER NOT NULL,
 version TEXT NOT NULL,
 created INTEGER NOT NULL,
 PRIMARY KEY(owner_id,id)
);
--> statement-breakpoint
CREATE INDEX readings_by_owner ON readings(owner_id,created DESC);
--> statement-breakpoint
CREATE TABLE observations (
 owner_id TEXT NOT NULL,
 id TEXT NOT NULL,
 reading_id TEXT NOT NULL,
 outcome TEXT NOT NULL,
 occurred TEXT,
 note TEXT NOT NULL,
 created INTEGER NOT NULL,
 PRIMARY KEY(owner_id,id),
 FOREIGN KEY(owner_id,reading_id) REFERENCES readings(owner_id,id) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE INDEX observations_by_reading ON observations(owner_id,reading_id,created);


-- 0001_alpha.sql
CREATE TABLE chart_profiles(
 owner_id TEXT NOT NULL, id TEXT NOT NULL, chart TEXT NOT NULL, created INTEGER NOT NULL,
 PRIMARY KEY(owner_id,id)
);
--> statement-breakpoint
CREATE TABLE analysis_runs(
 owner_id TEXT NOT NULL,id TEXT NOT NULL,profile TEXT NOT NULL,year INTEGER NOT NULL,
 version TEXT NOT NULL,snapshot TEXT NOT NULL,created INTEGER NOT NULL,
 PRIMARY KEY(owner_id,id), UNIQUE(owner_id,profile,year,version),
 FOREIGN KEY(owner_id,profile) REFERENCES chart_profiles(owner_id,id) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE claims(
 owner_id TEXT NOT NULL,run TEXT NOT NULL,code TEXT NOT NULL,body TEXT NOT NULL,
 PRIMARY KEY(owner_id,run,code),
 FOREIGN KEY(owner_id,run) REFERENCES analysis_runs(owner_id,id) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE life_events(
 owner_id TEXT NOT NULL,id TEXT NOT NULL,profile TEXT NOT NULL,code TEXT NOT NULL,
 period TEXT NOT NULL,outcome TEXT NOT NULL,note TEXT NOT NULL,seen INTEGER NOT NULL,created INTEGER NOT NULL,
 PRIMARY KEY(owner_id,id), UNIQUE(owner_id,profile,code,period),
 FOREIGN KEY(owner_id,profile) REFERENCES chart_profiles(owner_id,id) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE claim_reviews(
 owner_id TEXT NOT NULL,run TEXT NOT NULL,code TEXT NOT NULL,event TEXT NOT NULL,
 rating TEXT NOT NULL,created INTEGER NOT NULL,PRIMARY KEY(owner_id,run,code,event),
 FOREIGN KEY(owner_id,run,code) REFERENCES claims(owner_id,run,code) ON DELETE CASCADE,
 FOREIGN KEY(owner_id,event) REFERENCES life_events(owner_id,id) ON DELETE CASCADE
);


-- 0002_life_book.sql
ALTER TABLE life_events ADD COLUMN domain TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE life_events ADD COLUMN kind TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE life_events ADD COLUMN subject TEXT NOT NULL DEFAULT '未註記';
--> statement-breakpoint
ALTER TABLE life_events ADD COLUMN title TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE life_events ADD COLUMN updated INTEGER;


-- 0003_patterns.sql
CREATE TABLE pattern_revisions (
 seq INTEGER PRIMARY KEY AUTOINCREMENT,
 owner_id TEXT NOT NULL,
 pid TEXT NOT NULL,
 rev INTEGER NOT NULL,
 enabled INTEGER NOT NULL,
 body TEXT NOT NULL,
 created INTEGER NOT NULL,
 UNIQUE(owner_id,pid,rev)
);


-- 0004_trial.sql
CREATE TABLE trial_preferences (
 owner_id TEXT PRIMARY KEY,
 profile TEXT NOT NULL,
 FOREIGN KEY(owner_id,profile) REFERENCES chart_profiles(owner_id,id) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE trial_choices (
 owner_id TEXT NOT NULL, event TEXT NOT NULL, category TEXT NOT NULL, annual INTEGER NOT NULL,
 signal INTEGER NOT NULL, observed INTEGER NOT NULL, blind INTEGER NOT NULL,
 version TEXT NOT NULL, accepted INTEGER NOT NULL,
 PRIMARY KEY(owner_id,event),
 UNIQUE(owner_id,category,annual),
 FOREIGN KEY(owner_id,event) REFERENCES life_events(owner_id,id) ON DELETE CASCADE
);


-- 0005_self_notes.sql
CREATE TABLE self_notes (
 owner_id TEXT NOT NULL, profile TEXT NOT NULL, id TEXT NOT NULL,
 topic INTEGER NOT NULL, statement TEXT NOT NULL, verdict TEXT NOT NULL,
 reference TEXT NOT NULL, created INTEGER NOT NULL, updated INTEGER NOT NULL,
 PRIMARY KEY(owner_id,profile,id),
 FOREIGN KEY(owner_id,profile) REFERENCES chart_profiles(owner_id,id) ON DELETE CASCADE
);


-- 0006_chart_names.sql
-- Preserve every chart id, including all linked events and reviews.
WITH ranked AS MATERIALIZED (
 SELECT owner_id,id,trim(json_extract(chart,'$.name')) AS label,
 row_number() OVER (PARTITION BY owner_id,lower(trim(json_extract(chart,'$.name'))) ORDER BY created,id) AS n
 FROM chart_profiles
)
UPDATE chart_profiles AS p
 SET chart=json_set(p.chart,'$.name',substr(r.label,1,28-length(CAST(r.n AS TEXT)))||'（'||r.n||'）')
 FROM ranked AS r
 WHERE p.owner_id=r.owner_id AND p.id=r.id AND r.n>1;
--> statement-breakpoint
CREATE UNIQUE INDEX chart_owner_name
 ON chart_profiles(owner_id,lower(trim(json_extract(chart,'$.name'))));


-- 0007_dialog.sql
CREATE TABLE buddy_ai_budget (day TEXT PRIMARY KEY, used INTEGER NOT NULL);


-- 0008_auth.sql
-- 登入帳戶表（Better Auth 1.7 產生，SQLite / D1）。與 0000–0007 的 12 張資料表並存。
create table "user" ("id" text not null primary key, "name" text not null, "email" text not null unique, "emailVerified" integer not null, "image" text, "createdAt" date not null, "updatedAt" date not null);
create table "session" ("id" text not null primary key, "expiresAt" date not null, "token" text not null unique, "createdAt" date not null, "updatedAt" date not null, "ipAddress" text, "userAgent" text, "userId" text not null references "user" ("id") on delete cascade);
create table "account" ("id" text not null primary key, "accountId" text not null, "providerId" text not null, "userId" text not null references "user" ("id") on delete cascade, "accessToken" text, "refreshToken" text, "idToken" text, "accessTokenExpiresAt" date, "refreshTokenExpiresAt" date, "scope" text, "password" text, "createdAt" date not null, "updatedAt" date not null);
create table "verification" ("id" text not null primary key, "identifier" text not null, "value" text not null, "expiresAt" date not null, "createdAt" date not null, "updatedAt" date not null);
create index "session_userId_idx" on "session" ("userId");
create index "account_userId_idx" on "account" ("userId");
create index "verification_identifier_idx" on "verification" ("identifier");


INSERT INTO d1_migrations(name) VALUES('0000_journal.sql');
INSERT INTO d1_migrations(name) VALUES('0001_alpha.sql');
INSERT INTO d1_migrations(name) VALUES('0002_life_book.sql');
INSERT INTO d1_migrations(name) VALUES('0003_patterns.sql');
INSERT INTO d1_migrations(name) VALUES('0004_trial.sql');
INSERT INTO d1_migrations(name) VALUES('0005_self_notes.sql');
INSERT INTO d1_migrations(name) VALUES('0006_chart_names.sql');
INSERT INTO d1_migrations(name) VALUES('0007_dialog.sql');
INSERT INTO d1_migrations(name) VALUES('0008_auth.sql');
