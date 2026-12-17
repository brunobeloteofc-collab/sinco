INSERT INTO cosmetic_items(item_key,name,description,category,unlock_cost,active) VALUES
  ('alex_classic_background','Biblioteca clássica','Um cenário acolhedor para o Mundo do Alex.','background',0,TRUE),
  ('alex_night_sky','Céu noturno','Um fundo estrelado em azul profundo.','background',25,TRUE),
  ('alex_gold_glasses','Óculos dourados','Uma variação dourada dos óculos do Alex.','glasses',30,TRUE),
  ('alex_study_cape','Capa de estudos','Uma capa especial para celebrar sua rotina.','cape',40,TRUE),
  ('alex_laurel_pin','Broche de louros','Um pequeno símbolo de dedicação.','accessory',20,TRUE)
ON CONFLICT(item_key) DO NOTHING;
