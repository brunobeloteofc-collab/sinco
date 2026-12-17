INSERT INTO admin_roles(role_key,permissions) VALUES
  ('community_moderator','["community.moderate"]'::jsonb)
ON CONFLICT(role_key) DO NOTHING;
