-- ---------------------------------------------------------------------------
-- Cloudaise Property — PostgreSQL schema for Supabase
--
-- Run this in the Supabase SQL editor. The shapes mirror src/lib/types.ts, so
-- the seeded catalogue can be swapped for real queries without touching the UI.
-- ---------------------------------------------------------------------------

create extension if not exists "pgcrypto";
create extension if not exists "pg_trgm";

-- Enums ---------------------------------------------------------------------
do $$ begin
  create type listing_intent as enum ('buy', 'rent', 'commercial', 'project');
exception when duplicate_object then null; end $$;

do $$ begin
  create type property_type as enum (
    'apartment','villa','independent-house','plot','builder-floor','penthouse',
    'studio','office','shop','showroom','warehouse','co-working'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type furnishing_type as enum ('unfurnished','semi-furnished','fully-furnished');
exception when duplicate_object then null; end $$;

do $$ begin
  create type possession_status as enum ('ready-to-move','under-construction','new-launch');
exception when duplicate_object then null; end $$;

do $$ begin
  create type posted_by_type as enum ('owner','agent','builder');
exception when duplicate_object then null; end $$;

do $$ begin
  create type listing_status as enum ('pending','approved','rejected','sold');
exception when duplicate_object then null; end $$;

do $$ begin
  create type user_role as enum ('user','agent','builder','admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type lead_status as enum ('new','contacted','visit-scheduled','closed');
exception when duplicate_object then null; end $$;

-- Profiles ------------------------------------------------------------------
create table if not exists profiles (
  id            uuid primary key default gen_random_uuid(),
  auth_uid      text unique,                       -- Firebase uid
  name          text not null,
  email         text unique,
  phone         text,
  photo_url     text,
  role          user_role not null default 'user',
  city          text,
  email_verified boolean not null default false,
  phone_verified boolean not null default false,
  verified      boolean not null default false,
  status        text not null default 'active',
  created_at    timestamptz not null default now()
);

-- Agents & builders ---------------------------------------------------------
create table if not exists agents (
  id              uuid primary key default gen_random_uuid(),
  profile_id      uuid references profiles(id) on delete set null,
  slug            text unique not null,
  name            text not null,
  agency          text,
  avatar          text,
  city            text not null,
  localities      text[] not null default '{}',
  experience_years int not null default 0,
  rating          numeric(2,1) not null default 0,
  review_count    int not null default 0,
  deals_closed    int not null default 0,
  specialisation  text[] not null default '{}',
  languages       text[] not null default '{}',
  rera_id         text,
  verified        boolean not null default false,
  phone           text,
  email           text,
  about           text,
  created_at      timestamptz not null default now()
);

create table if not exists builders (
  id                 uuid primary key default gen_random_uuid(),
  slug               text unique not null,
  name               text not null,
  logo               text,
  cover              text,
  headquarters       text,
  established_year   int,
  projects_completed int not null default 0,
  projects_ongoing   int not null default 0,
  cities_present     text[] not null default '{}',
  rating             numeric(2,1) not null default 0,
  rera_registered    boolean not null default false,
  about              text,
  created_at         timestamptz not null default now()
);

-- Properties ----------------------------------------------------------------
create table if not exists properties (
  id                  uuid primary key default gen_random_uuid(),
  owner_profile_id    uuid references profiles(id) on delete set null,
  -- Firebase uid of the real poster. Text, not a FK — this app authenticates
  -- through Firebase while the DB is Postgres/Supabase, so there is no
  -- bridged profiles row to reference for every user yet.
  owner_key           text,
  -- Plain text rather than a FK: agents/builders are still a static seeded
  -- catalogue (ids like "ag-01"), not real relational rows.
  agent_id            text,
  builder_id          text,

  slug                text unique not null,
  title               text not null,
  description         text,
  intent              listing_intent not null,
  property_type       property_type not null,
  status              listing_status not null default 'pending',

  price               bigint not null check (price >= 0),
  price_per_sqft      int,
  maintenance_monthly int,
  security_deposit    bigint,
  negotiable          boolean not null default true,

  area_sqft           int not null check (area_sqft > 0),
  carpet_area_sqft    int,
  bedrooms            int not null default 0,
  bathrooms           int not null default 0,
  balconies           int not null default 0,
  floor               int,
  total_floors        int,
  facing              text,
  age_years           int not null default 0,

  furnishing          furnishing_type not null default 'unfurnished',
  possession          possession_status not null default 'ready-to-move',
  possession_date     date,
  rera_approved       boolean not null default false,
  rera_id             text,

  city                text not null,
  locality            text not null,
  address             text,
  pincode             text,
  lat                 double precision,
  lng                 double precision,

  amenities           text[] not null default '{}',
  images              text[] not null default '{}',
  virtual_tour_url    text,
  floor_plans         jsonb not null default '[]',
  nearby              jsonb not null default '{}',

  posted_by           posted_by_type not null default 'owner',
  owner_name          text,
  owner_phone         text,
  owner_email         text,

  featured            boolean not null default false,
  premium             boolean not null default false,
  verified            boolean not null default false,
  views               int not null default 0,

  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- Indexes that match how the search engine filters -------------------------
create index if not exists properties_owner_key_idx     on properties (owner_key);
create index if not exists properties_intent_status_idx on properties (intent, status);
create index if not exists properties_city_locality_idx on properties (city, locality);
create index if not exists properties_price_idx         on properties (price);
create index if not exists properties_area_idx          on properties (area_sqft);
create index if not exists properties_bedrooms_idx      on properties (bedrooms);
create index if not exists properties_created_idx       on properties (created_at desc);
create index if not exists properties_amenities_idx     on properties using gin (amenities);
create index if not exists properties_title_trgm_idx    on properties using gin (title gin_trgm_ops);

-- Projects ------------------------------------------------------------------
create table if not exists projects (
  id              uuid primary key default gen_random_uuid(),
  builder_id      uuid references builders(id) on delete cascade,
  slug            text unique not null,
  name            text not null,
  city            text not null,
  locality        text not null,
  cover           text,
  gallery         text[] not null default '{}',
  price_from      bigint,
  price_to        bigint,
  possession      possession_status not null default 'under-construction',
  possession_date date,
  rera_approved   boolean not null default false,
  rera_id         text,
  total_units     int,
  towers          int,
  acres           numeric(6,2),
  units           jsonb not null default '[]',
  amenities       text[] not null default '{}',
  highlights      text[] not null default '{}',
  lat             double precision,
  lng             double precision,
  description     text,
  created_at      timestamptz not null default now()
);

-- Engagement ----------------------------------------------------------------
create table if not exists leads (
  id          uuid primary key default gen_random_uuid(),
  property_id uuid references properties(id) on delete cascade,
  profile_id  uuid references profiles(id) on delete set null,
  kind        text not null default 'enquiry',
  name        text not null,
  phone       text not null,
  email       text,
  message     text,
  visit_date  date,
  visit_slot  text,
  status      lead_status not null default 'new',
  created_at  timestamptz not null default now()
);
create index if not exists leads_property_idx on leads (property_id, created_at desc);

create table if not exists favourites (
  profile_id  uuid references profiles(id) on delete cascade,
  property_id uuid references properties(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (profile_id, property_id)
);

create table if not exists recently_viewed (
  profile_id  uuid references profiles(id) on delete cascade,
  property_id uuid references properties(id) on delete cascade,
  viewed_at   timestamptz not null default now(),
  primary key (profile_id, property_id)
);

-- Buyer <-> seller chat, one conversation per (property, buyer). Identity is
-- stored as a text key (the Firebase uid) rather than a strict FK to
-- `profiles.id`, because Supabase RLS's auth.uid() reflects a *Supabase*
-- session — this app authenticates through Firebase, so there is no bridged
-- Supabase JWT to compare against. Reads are realtime-subscribed directly
-- from the browser using the anon key (conversation ids are unguessable
-- UUIDs, matching this app's `leads` trust model); writes always go through
-- the /api/messages/* routes using the service-role key, so nothing can be
-- inserted directly from the client.
create table if not exists conversations (
  id             uuid primary key default gen_random_uuid(),
  property_id    text not null,
  property_title text not null,
  property_slug  text not null,
  property_image text,
  buyer_key      text not null,
  buyer_name     text,
  seller_key     text,
  seller_name    text not null,
  seller_avatar  text,
  seller_role    posted_by_type not null default 'owner',
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (property_id, buyer_key)
);
create index if not exists conversations_buyer_idx on conversations (buyer_key, updated_at desc);
create index if not exists conversations_seller_idx on conversations (seller_key, updated_at desc);

create table if not exists chat_messages (
  id              uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations(id) on delete cascade,
  sender_key      text not null,
  body            text not null,
  offer_amount    bigint,
  created_at      timestamptz not null default now()
);
create index if not exists chat_messages_conversation_idx on chat_messages (conversation_id, created_at);

-- Enables Supabase Realtime (websocket push) for live message delivery.
-- Guarded so re-running this schema doesn't error on an existing membership.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'chat_messages'
  ) then
    alter publication supabase_realtime add table chat_messages;
  end if;
end $$;

create table if not exists notifications (
  id         uuid primary key default gen_random_uuid(),
  profile_id uuid references profiles(id) on delete cascade,
  kind       text not null,
  title      text not null,
  body       text,
  read       boolean not null default false,
  created_at timestamptz not null default now()
);

-- Commerce ------------------------------------------------------------------
create table if not exists payments (
  id          uuid primary key default gen_random_uuid(),
  profile_id  uuid references profiles(id) on delete set null,
  invoice_no  text unique not null,
  description text,
  amount      bigint not null,
  currency    text not null default 'INR',
  method      text,
  status      text not null default 'paid',
  created_at  timestamptz not null default now()
);

create table if not exists coupons (
  code        text primary key,
  description text,
  discount    text not null,
  uses        int not null default 0,
  max_uses    int,
  expires_at  date,
  active      boolean not null default true
);

create table if not exists blog_posts (
  slug          text primary key,
  title         text not null,
  excerpt       text,
  cover         text,
  category      text,
  author        text,
  author_avatar text,
  tags          text[] not null default '{}',
  read_minutes  int,
  content       text,
  published     boolean not null default true,
  published_at  timestamptz not null default now()
);

-- Admin-only: builder/partner ad campaigns. No public read policy — only the
-- service-role key (admin API routes) touches this table.
create table if not exists ad_campaigns (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  advertiser   text not null,
  placement    text not null,
  impressions  bigint not null default 0,
  clicks       bigint not null default 0,
  spend        bigint not null default 0,
  status       text not null default 'live',
  ends_at      date,
  created_at   timestamptz not null default now()
);

-- Editable site copy — a single row, edited from /admin/site-content.
-- Public read (the live site renders from it), writes go through the admin
-- API using the service-role key like every other admin table here.
create table if not exists site_settings (
  id                text primary key default 'default',
  tagline           text,
  description       text,
  email             text,
  phone             text,
  whatsapp          text,
  address           text,
  social_instagram  text,
  social_linkedin   text,
  social_x          text,
  social_youtube    text,
  hero_eyebrow      text,
  hero_subheading   text,
  stats             jsonb not null default '[]',
  updated_at        timestamptz not null default now()
);

-- Keep updated_at honest ----------------------------------------------------
create or replace function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists properties_updated_at on properties;
create trigger properties_updated_at
  before update on properties
  for each row execute function set_updated_at();

-- Row level security --------------------------------------------------------
alter table properties     enable row level security;
alter table profiles       enable row level security;
alter table leads          enable row level security;
alter table favourites     enable row level security;
alter table recently_viewed enable row level security;

-- Anyone may read approved listings.
drop policy if exists "public reads approved properties" on properties;
create policy "public reads approved properties"
  on properties for select
  using (status = 'approved');

-- Writes (insert/update/delete) intentionally have no client-facing policy:
-- this app authenticates through Firebase, so there is no Supabase auth.uid()
-- to check ownership against. Every write goes through /api/properties/*
-- using the service-role key, which validates owner_key server-side and
-- bypasses RLS by design — see the note on `owner_key` above.

-- Leads are readable only by the listing owner.
drop policy if exists "listing owner reads leads" on leads;
create policy "listing owner reads leads"
  on leads for select
  using (
    exists (
      select 1 from properties p
      where p.id = leads.property_id
        and p.owner_profile_id = auth.uid()
    )
  );

-- Anyone may submit a lead.
drop policy if exists "anyone submits a lead" on leads;
create policy "anyone submits a lead"
  on leads for insert
  with check (true);

-- A profile row is private to its owner.
drop policy if exists "own profile" on profiles;
create policy "own profile"
  on profiles for all
  using (id = auth.uid())
  with check (id = auth.uid());

-- Chat: readable by anyone holding the (unguessable) conversation id, so the
-- browser can subscribe to Realtime directly with the anon key. Every write
-- goes through /api/messages/* using the service-role key, so no insert/
-- update/delete policy is defined here on purpose — the client cannot write
-- directly no matter what key it holds.
alter table conversations  enable row level security;
alter table chat_messages  enable row level security;

drop policy if exists "read conversation by id" on conversations;
create policy "read conversation by id"
  on conversations for select
  using (true);

drop policy if exists "read messages by conversation" on chat_messages;
create policy "read messages by conversation"
  on chat_messages for select
  using (true);

-- Blog: anyone may read published posts; writes go through the admin API
-- (service-role key) exactly like properties.
alter table blog_posts enable row level security;
drop policy if exists "public reads published posts" on blog_posts;
create policy "public reads published posts"
  on blog_posts for select
  using (published = true);

-- Ad campaigns: admin-only, no client-facing policy at all.
alter table ad_campaigns enable row level security;

-- Site settings: anyone may read (the live site renders from this row);
-- writes go through the admin API (service-role key) only.
alter table site_settings enable row level security;
drop policy if exists "public reads site settings" on site_settings;
create policy "public reads site settings"
  on site_settings for select
  using (true);
