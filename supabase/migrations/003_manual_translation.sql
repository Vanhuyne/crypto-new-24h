alter table articles alter column title_vi      drop not null;
alter table articles alter column content_vi    drop not null;
alter table articles alter column summary_vi    drop not null;
alter table articles alter column slug          drop not null;
alter table articles alter column translated_at drop not null;

update articles set
  title_vi      = null,
  content_vi    = null,
  summary_vi    = null,
  slug          = null,
  translated_at = null,
  status        = 'pending',
  published_at  = null;
