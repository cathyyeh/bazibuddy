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
