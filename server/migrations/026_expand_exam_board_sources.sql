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
