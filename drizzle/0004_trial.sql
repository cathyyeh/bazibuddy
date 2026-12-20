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
