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
