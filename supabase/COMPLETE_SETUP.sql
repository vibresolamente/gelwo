-- GELWO TECHNOLOGIES — COMPLETE FOOLPROOF SUPABASE SQL SETUP
-- Run this ENTIRE script once in: https://supabase.com/dashboard/project/qrlojmvovvknirdjatsr/sql
-- Safe to re-run anytime. No blocking foreign-key errors.

-- 1. Customers
create table if not exists customers (
  id text primary key,
  account_type text not null default 'Personal',
  full_name text not null,
  organisation text,
  email text not null,
  phone text not null,
  password_hash text,
  created_at timestamptz default now()
);
alter table customers add column if not exists password_hash text;

-- 2. Product Categories & Products
create table if not exists product_categories (
  id text primary key,
  slug text unique not null,
  name text not null,
  description text,
  sort_order int default 1,
  active boolean default true
);

create table if not exists products (
  id text primary key,
  sku text unique not null,
  name text not null,
  category_slug text,
  category_name text not null,
  brand text,
  model text,
  price_kes numeric,
  is_indicative_price boolean default true,
  direct_order_enabled boolean default true,
  quote_enabled boolean default true,
  supplier_status text default 'Supplier Available',
  fulfilment_estimate text,
  warranty text,
  stock_quantity int default 0,
  tracking_number text,
  description text,
  specifications jsonb default '[]'::jsonb,
  image_data_url text,
  created_at timestamptz default now()
);
alter table products add column if not exists stock_quantity int default 0;
alter table products add column if not exists tracking_number text;
alter table products add column if not exists image_data_url text;
alter table products drop constraint if exists products_category_slug_fkey;

-- 3. Service Categories & Services
create table if not exists service_categories (
  id text primary key,
  slug text unique not null,
  name text not null,
  description text
);

create table if not exists services (
  slug text primary key,
  number text not null,
  title text not null,
  category_slug text,
  category_name text,
  overview text not null,
  sub_services jsonb default '[]'::jsonb,
  deliverables jsonb default '[]'::jsonb,
  engagement_model text,
  image_data_url text,
  created_at timestamptz default now()
);
alter table services add column if not exists image_data_url text;
alter table services drop constraint if exists services_category_slug_fkey;

-- 4. Orders (no blocking FK on customer_id)
create table if not exists orders (
  order_ref text primary key,
  customer_id text,
  customer_type text not null,
  full_name text not null,
  phone text not null,
  email text not null,
  organisation text,
  county text not null,
  town text not null,
  estate text not null,
  street text not null,
  fulfilment_method text not null,
  payment_preference text not null,
  items jsonb not null,
  subtotal_kes numeric not null,
  delivery_fee_kes numeric not null,
  total_kes numeric not null,
  status text not null default 'Awaiting supplier confirmation',
  tracking jsonb,
  documents_approved boolean default false,
  delivery_lat numeric,
  delivery_lng numeric,
  created_at timestamptz default now()
);
alter table orders add column if not exists documents_approved boolean default false;
alter table orders add column if not exists delivery_lat numeric;
alter table orders add column if not exists delivery_lng numeric;

-- 5. Quotations (no blocking FK on customer_id)
create table if not exists quotations (
  quote_ref text primary key,
  customer_id text,
  customer_or_org text not null,
  contact_person text not null,
  phone text not null,
  email text not null,
  products_requested text not null,
  quantities text not null,
  specifications text not null,
  delivery_location text not null,
  expected_date text not null,
  quoted_amount_kes numeric,
  quotation_file_name text,
  quotation_file_url text,
  status text not null default 'Pending Admin Review',
  created_at timestamptz default now()
);
alter table quotations add column if not exists quotation_file_name text;
alter table quotations add column if not exists quotation_file_url text;

-- 6. Service Requests (no blocking FK on customer_id)
create table if not exists service_requests (
  request_ref text primary key,
  customer_id text,
  service_slug text not null,
  service_title text not null,
  customer_or_org text not null,
  contact_person text not null,
  phone text not null,
  email text not null,
  site_location text not null,
  site_lat numeric,
  site_lng numeric,
  preferred_date text not null,
  scope_description text not null,
  status text not null default 'Pending Technical Assessment',
  tracking jsonb,
  documents_approved boolean default false,
  created_at timestamptz default now()
);
alter table service_requests add column if not exists site_lat numeric;
alter table service_requests add column if not exists site_lng numeric;
alter table service_requests add column if not exists tracking jsonb;
alter table service_requests add column if not exists documents_approved boolean default false;

-- 7. Delivery Notes / Invoices / Receipts (no blocking FK on customer_id)
create table if not exists delivery_notes (
  id text primary key,
  note_ref text unique not null,
  doc_type text not null default 'DELIVERY_NOTE',
  customer_id text,
  customer_name text not null,
  order_ref text,
  file_name text not null,
  file_data_url text not null,
  notes text,
  uploaded_at timestamptz default now()
);
alter table delivery_notes add column if not exists doc_type text not null default 'DELIVERY_NOTE';

-- 8. Customer <-> Admin Chat Messages (no blocking FK on customer_id)
create table if not exists customer_messages (
  id text primary key,
  customer_id text,
  customer_name text not null,
  sender text not null,
  text text not null,
  timestamp timestamptz default now()
);

-- 9. Suppliers, Purchase Orders, Audit Logs, Promo Codes, Reviews, Ad Banners
create table if not exists suppliers (
  id text primary key,
  name text not null,
  category text not null,
  phone text not null,
  email text not null,
  lead_time_days text,
  active boolean default true
);

create table if not exists purchase_orders (
  po_ref text primary key,
  supplier_name text not null,
  order_ref text,
  items_summary text not null,
  cost_kes numeric not null,
  status text not null default 'Issued',
  created_at timestamptz default now()
);

create table if not exists audit_logs (
  id text primary key,
  staff text not null,
  action text not null,
  target text not null,
  timestamp timestamptz default now()
);

create table if not exists promo_codes (
  id text primary key,
  code text unique not null,
  discount_type text not null default 'KES',
  discount_value numeric not null,
  active boolean default true,
  created_at timestamptz default now()
);

create table if not exists product_reviews (
  id text primary key,
  product_id text not null,
  customer_name text not null,
  rating int not null check (rating >= 1 and rating <= 5),
  comment text not null,
  verified_purchase boolean default false,
  created_at timestamptz default now()
);

create table if not exists ad_banners (
  id text primary key,
  title text not null,
  image_url text not null,
  created_at timestamptz default now()
);

create table if not exists return_requests (
  return_ref text primary key,
  customer_id text,
  customer_email text,
  order_ref text not null,
  product_name text not null,
  reason text not null,
  description text not null,
  status text not null default 'Under Review',
  created_at timestamptz default now()
);

-- 10. Public Storage Buckets for Pictures & Documents
insert into storage.buckets (id, name, public)
values ('product-media', 'product-media', true)
on conflict (id) do update set public = true;

insert into storage.buckets (id, name, public)
values ('customer-documents', 'customer-documents', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read product-media" on storage.objects;
create policy "Public read product-media"
on storage.objects for select
using (bucket_id in ('product-media', 'customer-documents'));

drop policy if exists "Service upload media" on storage.objects;
create policy "Service upload media"
on storage.objects for insert
with check (bucket_id in ('product-media', 'customer-documents'));

-- 11. Automatic Distance-Based Delivery Pricing & Management System
create table if not exists delivery_settings (
  id text primary key,
  address text not null,
  lat numeric not null,
  lng numeric not null,
  updated_at timestamptz default now()
);

create table if not exists delivery_tariffs (
  id text primary key,
  min_km numeric not null,
  max_km numeric,
  fee_kes numeric,
  label text not null,
  sort_order int not null default 1
);

create table if not exists transport_providers (
  id text primary key,
  name text not null,
  provider_type text not null default 'boda_boda',
  phone text not null,
  service_areas text not null default '',
  agreed_fare_kes numeric not null default 0,
  active boolean default true,
  created_at timestamptz default now()
);

create table if not exists delivery_records (
  order_ref text primary key,
  customer_name text not null,
  destination_address text not null,
  destination_lat numeric not null,
  destination_lng numeric not null,
  road_distance_km numeric,
  route_status text not null default 'UNAVAILABLE',
  customer_delivery_fee_kes numeric not null default 0,
  manual_quote_required boolean default false,
  revised_quote_kes numeric,
  transport_mode text not null default 'boda_local',
  primary_provider_id text,
  final_mile_provider_id text,
  boda_cost_kes numeric not null default 0,
  matatu_cost_kes numeric not null default 0,
  collection_handling_kes numeric not null default 0,
  final_mile_cost_kes numeric not null default 0,
  dispatch_approved boolean default false,
  milestone text not null default 'Pending Review',
  proof_of_delivery_note text,
  delivered_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Seed initial HQ coordinates & tariff table safely
insert into delivery_settings (id, address, lat, lng)
values (
  'main-hq',
  'Lwande Apartment, Room 52, Along Kakamega–Kisumu Highway (A1) (near Kakamega CBD & Muliro Gardens), Kakamega County, Kenya',
  0.268965,
  34.750483
) on conflict (id) do nothing;

insert into delivery_tariffs (id, min_km, max_km, fee_kes, label, sort_order) values
  ('tier-1', 0, 2, 0, '0–2 km', 1),
  ('tier-2', 2, 7, 100, 'Above 2–7 km', 2),
  ('tier-3', 7, 15, 200, 'Above 7–15 km', 3),
  ('tier-4', 15, 25, 300, 'Above 15–25 km', 4),
  ('tier-5', 25, 40, 400, 'Above 25–40 km', 5),
  ('tier-6', 40, 60, 500, 'Above 40–60 km', 6),
  ('tier-7', 60, null, null, 'Above 60 km', 7)
on conflict (id) do nothing;

-- 12. Customer & Guest Enquiries (visible to Admin regardless of account)
create table if not exists enquiries (
  enquiry_ref text primary key,
  type text not null default 'General Enquiry',
  full_name text not null,
  email text not null,
  phone text not null,
  subject text not null,
  details text not null,
  status text not null default 'Received',
  admin_response text,
  resolved boolean default false,
  created_at timestamptz default now()
);

-- 13. Centralised AI Marketing Hub
create table if not exists marketing_campaigns (
  id text primary key,
  name text not null,
  objective text not null default 'Brand awareness',
  target_audience text not null default 'Kakamega & Western Kenya Businesses',
  item_type text not null default 'service',
  item_ref text,
  item_name text not null,
  platforms jsonb default '[]'::jsonb,
  description text,
  start_date text,
  end_date text,
  status text not null default 'Generated',
  created_at timestamptz default now()
);

create table if not exists marketing_content (
  id text primary key,
  campaign_id text,
  platform text not null,
  content_type text not null default 'post',
  title text not null,
  caption text not null,
  hashtags text,
  cta text,
  visual_prompt text,
  scheduled_for text,
  status text not null default 'Awaiting Approval',
  approved_at timestamptz,
  published_at timestamptz,
  reach int default 0,
  engagements int default 0,
  clicks int default 0,
  created_at timestamptz default now()
);

create table if not exists marketing_connections (
  platform text primary key,
  connected boolean default false,
  account_handle text,
  auto_publish boolean default false,
  notes text,
  updated_at timestamptz default now()
);

insert into marketing_connections (platform, connected, auto_publish, notes) values
  ('instagram', false, false, 'Requires Meta Graph API OAuth credentials'),
  ('facebook', false, false, 'Requires Meta Graph API OAuth credentials'),
  ('tiktok', false, false, 'Requires TikTok Content Posting API OAuth'),
  ('whatsapp', false, false, 'Uses manual status copy or approved Business Platform templates'),
  ('linkedin', false, false, 'Requires LinkedIn Marketing API OAuth')
on conflict (platform) do nothing;
