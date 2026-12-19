-- Ajoute l'emplacement « hors-serie » (section Fondations, hors des sept blocs)
-- aux emplacements de vidéo autorisés. Aucune donnée n'est modifiée.
alter table public.video_lessons
  drop constraint if exists video_lessons_bloc_id_check;

alter table public.video_lessons
  add constraint video_lessons_bloc_id_check
    check (bloc_id in ('1', '2', '3', '4', '5', '6', '7', 'protocole', 'hors-serie'));
