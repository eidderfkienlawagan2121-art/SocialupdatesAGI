-- New department list
INSERT INTO "departments" ("name", "updatedAt")
SELECT n, CURRENT_TIMESTAMP FROM unnest(ARRAY[
  'ADMIN','HUMAN RESOURCE','PURCHASING','MECHANICAL','WAREHOUSE','QCA-QC',
  'QCA-QA','QCA-RND','PRODUCTION','KAIZEN','ELECTRICAL','E-SYSTEM DEV'
]) AS n
ON CONFLICT ("name") DO NOTHING;

-- Move accounts and posts from the old departments, then remove the old ones
CREATE TEMPORARY TABLE "dept_map" AS
SELECT o."id" AS old_id, n."id" AS new_id
FROM (VALUES
  ('Management','ADMIN'),
  ('Finance','ADMIN'),
  ('Sales & Marketing','ADMIN'),
  ('Human Resources','HUMAN RESOURCE'),
  ('Operations','PRODUCTION'),
  ('Logistics','WAREHOUSE'),
  ('Information Technology','E-SYSTEM DEV')
) AS m(old_name, new_name)
JOIN "departments" o ON o."name" = m.old_name
JOIN "departments" n ON n."name" = m.new_name;

UPDATE "users" u SET "departmentId" = m.new_id FROM "dept_map" m WHERE u."departmentId" = m.old_id;
UPDATE "posts" p SET "departmentId" = m.new_id FROM "dept_map" m WHERE p."departmentId" = m.old_id;
DELETE FROM "departments" d USING "dept_map" m WHERE d."id" = m.old_id;
DROP TABLE "dept_map";
