-- GELWO Technologies Supabase (PostgreSQL) Schema
-- Run this in Supabase SQL Editor: https://supabase.com/dashboard/project/qrlojmvovvknirdjatsr/sql

create table if not exists customers (
  id text primary key,
  account_type text not null default 'Personal',
  full_name text not null,
  organisation text,
  email text unique not null,
  phone text not null,
  password_hash text,
  created_at timestamptz default now()
);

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
  category_slug text references product_categories(slug) on delete set null,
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
  category_slug text references service_categories(slug) on delete set null,
  category_name text,
  overview text not null,
  sub_services jsonb default '[]'::jsonb,
  deliverables jsonb default '[]'::jsonb,
  engagement_model text,
  image_data_url text,
  created_at timestamptz default now()
);

create table if not exists orders (
  order_ref text primary key,
  customer_id text references customers(id) on delete set null,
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
  created_at timestamptz default now()
);

create table if not exists quotations (
  quote_ref text primary key,
  customer_id text references customers(id) on delete set null,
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
  status text not null default 'Pending Supplier Review',
  created_at timestamptz default now()
);

create table if not exists service_requests (
  request_ref text primary key,
  customer_id text references customers(id) on delete set null,
  service_slug text not null,
  service_title text not null,
  customer_or_org text not null,
  contact_person text not null,
  phone text not null,
  email text not null,
  site_location text not null,
  preferred_date text not null,
  scope_description text not null,
  status text not null default 'Pending Technical Assessment',
  created_at timestamptz default now()
);

create table if not exists delivery_notes (
  id text primary key,
  note_ref text unique not null,
  doc_type text not null default 'DELIVERY_NOTE',
  customer_id text references customers(id) on delete cascade,
  customer_name text not null,
  order_ref text,
  file_name text not null,
  file_data_url text not null,
  notes text,
  uploaded_at timestamptz default now()
);

create table if not exists customer_messages (
  id text primary key,
  customer_id text references customers(id) on delete cascade,
  customer_name text not null,
  sender text not null,
  text text not null,
  timestamp timestamptz default now()
);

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
