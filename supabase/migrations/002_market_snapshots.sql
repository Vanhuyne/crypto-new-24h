create table market_snapshots (
  id                uuid primary key default gen_random_uuid(),
  fear_greed        integer not null check (fear_greed between 0 and 100),
  fear_greed_label  text not null,
  btc_price         numeric not null,
  eth_price         numeric not null,
  btc_dominance     numeric not null,
  total_market_cap  numeric not null,
  recorded_at       timestamptz not null default now()
);

alter table market_snapshots enable row level security;

create policy "Public read snapshots"
  on market_snapshots for select using (true);

create policy "Authenticated insert snapshots"
  on market_snapshots for insert with check (auth.role() = 'authenticated');
