create type article_status as enum ('pending', 'published', 'rejected');

create table articles (
  id              uuid primary key default gen_random_uuid(),
  title_en        text not null,
  title_vi        text not null,
  content_en      text not null,
  content_vi      text not null,
  summary_vi      text not null,
  source_url      text not null unique,
  source_name     text not null,
  slug            text not null unique,
  thumbnail       text,
  status          article_status not null default 'pending',
  translated_at   timestamptz not null default now(),
  published_at    timestamptz,
  created_at      timestamptz not null default now()
);

alter table articles enable row level security;

create policy "Public read published"
  on articles for select using (status = 'published');

create policy "Authenticated manage all"
  on articles for all using (auth.role() = 'authenticated');
