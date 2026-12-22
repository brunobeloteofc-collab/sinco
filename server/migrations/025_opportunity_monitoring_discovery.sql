ALTER TABLE opportunity_monitor_snapshots
  ADD COLUMN IF NOT EXISTS content_excerpt TEXT,
  ADD COLUMN IF NOT EXISTS etag TEXT,
  ADD COLUMN IF NOT EXISTS last_modified TEXT;
CREATE TABLE IF NOT EXISTS opportunity_discoveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  official_source_id UUID NOT NULL REFERENCES official_sources(id) ON DELETE CASCADE,
  canonical_url TEXT NOT NULL UNIQUE,
  title VARCHAR(300) NOT NULL,
  snippet TEXT,
  content_hash CHAR(64),
  discovered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  review_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK(review_status IN ('pending','approved','rejected','imported')),
  reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX IF NOT EXISTS opportunity_discoveries_review_idx ON opportunity_discoveries(review_status,discovered_at DESC);
CREATE INDEX IF NOT EXISTS official_sources_active_type_idx ON official_sources(active,source_type);

INSERT INTO official_sources(source_key,institution,source_url,source_type) VALUES
 ('quadrix','Instituto Quadrix','https://www.quadrix.org.br/','exam_board'),
 ('nosso-rumo','Instituto Nosso Rumo','https://www.nossorumo.org.br/','exam_board'),
 ('consesp','Consesp','https://www.consesp.com.br/','exam_board'),
 ('cesgranrio','Fundação Cesgranrio','https://www.cesgranrio.org.br/','exam_board'),
 ('ibfc','Instituto Brasileiro de Formação e Capacitação - IBFC','https://www.ibfc.org.br/','exam_board'),
 ('ibade','Instituto Brasileiro de Apoio e Desenvolvimento Executivo - IBADE','https://www.ibade.org.br/','exam_board'),
 ('consulplan','Instituto Consulplan','https://www.institutoconsulplan.org.br/','exam_board'),
 ('idecan','Instituto de Desenvolvimento Educacional, Cultural e Assistencial Nacional - IDECAN','https://www.idecan.org.br/','exam_board'),
 ('fundatec','Fundação Universidade Empresa de Tecnologia e Ciências - Fundatec','https://www.fundatec.org.br/','exam_board')
ON CONFLICT(source_key) DO NOTHING;
