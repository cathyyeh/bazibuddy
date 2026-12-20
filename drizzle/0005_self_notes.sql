CREATE TABLE self_notes (
 owner_id TEXT NOT NULL, profile TEXT NOT NULL, id TEXT NOT NULL,
 topic INTEGER NOT NULL, statement TEXT NOT NULL, verdict TEXT NOT NULL,
 reference TEXT NOT NULL, created INTEGER NOT NULL, updated INTEGER NOT NULL,
 PRIMARY KEY(owner_id,profile,id),
 FOREIGN KEY(owner_id,profile) REFERENCES chart_profiles(owner_id,id) ON DELETE CASCADE
);
