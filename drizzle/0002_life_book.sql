ALTER TABLE life_events ADD COLUMN domain TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE life_events ADD COLUMN kind TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE life_events ADD COLUMN subject TEXT NOT NULL DEFAULT '未註記';
--> statement-breakpoint
ALTER TABLE life_events ADD COLUMN title TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE life_events ADD COLUMN updated INTEGER;
