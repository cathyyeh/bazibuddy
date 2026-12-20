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
