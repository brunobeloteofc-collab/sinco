INSERT INTO study_subjects(name,category) VALUES
  ('Língua Portuguesa','Conhecimentos gerais'),
  ('Raciocínio Lógico','Conhecimentos gerais'),
  ('Informática','Conhecimentos gerais'),
  ('Direito Constitucional','Direito'),
  ('Direito Administrativo','Direito'),
  ('Direito Penal','Direito'),
  ('Direito Processual Penal','Direito'),
  ('Direito Civil','Direito'),
  ('Direito Processual Civil','Direito'),
  ('Contabilidade','Conhecimentos específicos'),
  ('Administração Pública','Conhecimentos específicos'),
  ('Legislação Institucional','Conhecimentos específicos')
ON CONFLICT(name) DO NOTHING;

INSERT INTO achievements(achievement_key,title,description,icon_key,criteria) VALUES
  ('first_session','Primeiro passo','Registre sua primeira sessão de estudos.','book-open','{"type":"study_session_count","value":1}'),
  ('five_sessions','Ritmo em construção','Registre cinco sessões de estudo.','calendar-check','{"type":"study_session_count","value":5}'),
  ('first_question','Questão enfrentada','Responda sua primeira questão.','target','{"type":"question_attempt_count","value":1}'),
  ('first_diary','Diário iniciado','Escreva seu primeiro registro no diário.','notebook-pen','{"type":"diary_entry_count","value":1}'),
  ('week_of_learning','Semana de constância','Estude em cinco dias diferentes na mesma semana.','flame','{"type":"distinct_study_days_week","value":5}')
ON CONFLICT(achievement_key) DO NOTHING;
