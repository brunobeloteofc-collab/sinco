INSERT INTO official_sources(source_key,institution,source_url,source_type) VALUES
  ('planalto','Presidência da República - Portal Planalto','https://www.planalto.gov.br/','legislation'),
  ('mpsp','Ministério Público do Estado de São Paulo','https://www.mpsp.mp.br/','public_agency'),
  ('tjsp','Tribunal de Justiça do Estado de São Paulo','https://www.tjsp.jus.br/','public_agency'),
  ('doe-sp','Diário Oficial do Estado de São Paulo','https://www.doe.sp.gov.br/','official_gazette'),
  ('vunesp','Fundação VUNESP','https://www.vunesp.com.br/','exam_board'),
  ('fgv-conhecimento','FGV Conhecimento','https://conhecimento.fgv.br/concursos','exam_board'),
  ('cebraspe','Cebraspe','https://www.cebraspe.org.br/concursos','exam_board'),
  ('fcc','Fundação Carlos Chagas','https://www.concursosfcc.com.br/','exam_board'),
  ('ibam','Instituto Brasileiro de Administração Municipal','https://www.ibam-concursos.org.br/','exam_board')
ON CONFLICT(source_key) DO NOTHING;
