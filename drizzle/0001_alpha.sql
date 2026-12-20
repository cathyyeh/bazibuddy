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
