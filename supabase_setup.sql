-- =========================================================
-- Nelly Gadget Hub (NGH) - Safe, Idempotent Supabase Database Schema Setup
-- =========================================================

-- Enable UUID Extension
create extension if not exists "uuid-ossp";

-- 1. Create PROFILES Table
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  phone text,
  address text,
  is_admin boolean default false not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for profiles
alter table public.profiles enable row level security;

-- 2. Create PRODUCTS Table
create table if not exists public.products (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  description text,
  category text not null, -- 'iPhone', 'Android', 'Laptops', etc.
  brand text not null,     -- 'Apple', 'Samsung', 'Infinix', etc.
  price numeric not null check (price >= 0),
  stock int default 0 not null check (stock >= 0),
  image_url text,
  is_featured boolean default false not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for products
alter table public.products enable row level security;

-- 3. Create CART_ITEMS Table
create table if not exists public.cart_items (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  product_id uuid references public.products on delete cascade not null,
  quantity int default 1 not null check (quantity > 0),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (user_id, product_id)
);

-- Enable RLS for cart_items
alter table public.cart_items enable row level security;

-- 4. Create ORDERS Table
create table if not exists public.orders (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete set null,
  total_amount numeric not null check (total_amount >= 0),
  status text default 'pending'::text not null check (status in ('pending', 'whatsapp_pending', 'paid', 'shipped', 'delivered')),
  shipping_address text not null,
  phone text,
  payment_method text default 'paystack'::text not null check (payment_method in ('paystack', 'whatsapp')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for orders
alter table public.orders enable row level security;

-- 5. Create ORDER_ITEMS Table
create table if not exists public.order_items (
  id uuid default gen_random_uuid() primary key,
  order_id uuid references public.orders on delete cascade not null,
  product_id uuid references public.products on delete set null,
  quantity int not null check (quantity > 0),
  price numeric not null check (price >= 0)
);

-- Enable RLS for order_items
alter table public.order_items enable row level security;

-- 6. Create REVIEWS Table
create table if not exists public.reviews (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  product_id uuid references public.products on delete cascade not null,
  rating int not null check (rating >= 1 and rating <= 5),
  comment text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (user_id, product_id)
);

-- Enable RLS for reviews
alter table public.reviews enable row level security;


-- =========================================================
-- ROW LEVEL SECURITY (RLS) POLICIES (Idempotent Setup)
-- =========================================================

-- PRODUCTS POLICIES
drop policy if exists "Allow public read access to products" on public.products;
create policy "Allow public read access to products" on public.products
  for select using (true);

drop policy if exists "Allow admins to insert products" on public.products;
create policy "Allow admins to insert products" on public.products
  for insert with check (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.is_admin = true
    ) or (auth.jwt() ->> 'email') in ('oniellcharles@gmail.com', 'chaptonstone@gmail.com', 'admin@nellygadget.com')
  );

drop policy if exists "Allow admins to update products" on public.products;
create policy "Allow admins to update products" on public.products
  for update using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.is_admin = true
    ) or (auth.jwt() ->> 'email') in ('oniellcharles@gmail.com', 'chaptonstone@gmail.com', 'admin@nellygadget.com')
  );

drop policy if exists "Allow admins to delete products" on public.products;
create policy "Allow admins to delete products" on public.products
  for delete using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.is_admin = true
    ) or (auth.jwt() ->> 'email') in ('oniellcharles@gmail.com', 'chaptonstone@gmail.com', 'admin@nellygadget.com')
  );


-- PROFILES POLICIES
drop policy if exists "Allow users to read their own profile" on public.profiles;
create policy "Allow users to read their own profile" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "Allow users to update their own profile" on public.profiles;
create policy "Allow users to update their own profile" on public.profiles
  for update using (auth.uid() = id);

drop policy if exists "Allow users to insert their own profile" on public.profiles;
create policy "Allow users to insert their own profile" on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists "Allow admins to read all profiles" on public.profiles;
create policy "Allow admins to read all profiles" on public.profiles
  for select using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.is_admin = true
    ) or (auth.jwt() ->> 'email') in ('oniellcharles@gmail.com', 'chaptonstone@gmail.com', 'admin@nellygadget.com')
  );

drop policy if exists "Allow admins to update all profiles" on public.profiles;
create policy "Allow admins to update all profiles" on public.profiles
  for update using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.is_admin = true
    ) or (auth.jwt() ->> 'email') in ('oniellcharles@gmail.com', 'chaptonstone@gmail.com', 'admin@nellygadget.com')
  );


-- CART ITEMS POLICIES
drop policy if exists "Allow users to read their own cart items" on public.cart_items;
create policy "Allow users to read their own cart items" on public.cart_items
  for select using (auth.uid() = user_id);

drop policy if exists "Allow users to insert their own cart items" on public.cart_items;
create policy "Allow users to insert their own cart items" on public.cart_items
  for insert with check (auth.uid() = user_id);

drop policy if exists "Allow users to update their own cart items" on public.cart_items;
create policy "Allow users to update their own cart items" on public.cart_items
  for update using (auth.uid() = user_id);

drop policy if exists "Allow users to delete their own cart items" on public.cart_items;
create policy "Allow users to delete their own cart items" on public.cart_items
  for delete using (auth.uid() = user_id);


-- ORDERS POLICIES
drop policy if exists "Allow users to read their own orders" on public.orders;
create policy "Allow users to read their own orders" on public.orders
  for select using (auth.uid() = user_id);

drop policy if exists "Allow users to insert their own orders" on public.orders;
create policy "Allow users to insert their own orders" on public.orders
  for insert with check (auth.uid() = user_id);

drop policy if exists "Allow admins to do everything with orders" on public.orders;
create policy "Allow admins to do everything with orders" on public.orders
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.is_admin = true
    ) or (auth.jwt() ->> 'email') in ('oniellcharles@gmail.com', 'chaptonstone@gmail.com', 'admin@nellygadget.com')
  );


-- ORDER ITEMS POLICIES
drop policy if exists "Allow users to read their own order items" on public.order_items;
create policy "Allow users to read their own order items" on public.order_items
  for select using (
    exists (
      select 1 from public.orders
      where orders.id = order_items.order_id and orders.user_id = auth.uid()
    )
  );

drop policy if exists "Allow users to insert their own order items" on public.order_items;
create policy "Allow users to insert their own order items" on public.order_items
  for insert with check (
    exists (
      select 1 from public.orders
      where orders.id = order_items.order_id and orders.user_id = auth.uid()
    )
  );

drop policy if exists "Allow admins to do everything with order items" on public.order_items;
create policy "Allow admins to do everything with order items" on public.order_items
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.is_admin = true
    ) or (auth.jwt() ->> 'email') in ('oniellcharles@gmail.com', 'chaptonstone@gmail.com', 'admin@nellygadget.com')
  );


-- REVIEWS POLICIES
drop policy if exists "Allow public read access to reviews" on public.reviews;
create policy "Allow public read access to reviews" on public.reviews
  for select using (true);

drop policy if exists "Allow users to insert reviews" on public.reviews;
create policy "Allow users to insert reviews" on public.reviews
  for insert with check (auth.uid() = user_id);

drop policy if exists "Allow users to update reviews" on public.reviews;
create policy "Allow users to update reviews" on public.reviews
  for update using (auth.uid() = user_id);

drop policy if exists "Allow users to delete reviews" on public.reviews;
create policy "Allow users to delete reviews" on public.reviews
  for delete using (auth.uid() = user_id);


-- =========================================================
-- TRIGGERS & FUNCTIONS
-- =========================================================

-- Trigger function to automatically create a profile after signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, phone, address, is_admin)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    coalesce(new.raw_user_meta_data->>'address', ''),
    (
      new.email = 'oniellcharles@gmail.com' or 
      new.email = 'chaptonstone@gmail.com' or
      new.email = 'admin@nellygadget.com'
    ) -- Auto-assign admin if email matches, regardless of client metadata!
  );
  return new;
end;
$$ language plpgsql security definer;

-- Drop trigger if it exists, then recreate
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- =========================================================
-- ELEVATE EXISTING USERS (Directly assigns Admin status)
-- =========================================================

-- Create profiles for existing users if they signed up but have no profile
insert into public.profiles (id, full_name, phone, address, is_admin)
select 
  id, 
  coalesce(raw_user_meta_data->>'full_name', 'System Admin'), 
  coalesce(raw_user_meta_data->>'phone', ''), 
  coalesce(raw_user_meta_data->>'address', ''), 
  (email = 'oniellcharles@gmail.com' or email = 'chaptonstone@gmail.com' or email = 'admin@nellygadget.com')
from auth.users
where id not in (select id from public.profiles)
on conflict (id) do nothing;

-- Ensure both admin emails have is_admin = true
update public.profiles
set is_admin = true
where id in (
  select id from auth.users
  where email in ('oniellcharles@gmail.com', 'chaptonstone@gmail.com', 'admin@nellygadget.com')
);


-- =========================================================
-- 7. Create SITE_SETTINGS Table
-- =========================================================
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for site_settings
alter table public.site_settings enable row level security;

-- SITE SETTINGS POLICIES
drop policy if exists "Allow public read access to site_settings" on public.site_settings;
create policy "Allow public read access to site_settings" on public.site_settings
  for select using (true);

drop policy if exists "Allow admins to edit site_settings" on public.site_settings;
create policy "Allow admins to edit site_settings" on public.site_settings
  for all using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.is_admin = true
    )
  );


-- =========================================================
-- SEED DATA (Only inserted if products table is currently empty)
-- =========================================================
do $$
begin
  if not exists (select 1 from public.products) then
    insert into public.products (name, description, category, brand, price, stock, image_url, is_featured) values
    ('iPhone 15 Pro Max', 'Titanium design, A17 Pro chip, customizable Action button, and the most powerful iPhone camera system ever. 256GB, Brand New.', 'iPhone', 'Apple', 1450000, 12, 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&auto=format&fit=crop&q=60', true),
    ('iPhone 14 Pro', 'Dynamic Island, 48MP Camera, Always-On display, and A16 Bionic processor. 128GB, Pristine UK-Used.', 'iPhone', 'Apple', 1150000, 8, 'https://images.unsplash.com/photo-1678685888221-cda773a3dcdb?w=800&auto=format&fit=crop&q=60', true),
    ('Samsung Galaxy S24 Ultra', 'Titanium frame, built-in S Pen, ultimate 200MP camera, and advanced Galaxy AI features. 512GB, Dual Sim.', 'Android', 'Samsung', 1550000, 10, 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800&auto=format&fit=crop&q=60', true),
    ('Google Pixel 8 Pro', 'The all-Pro phone engineered by Google. Dynamic Gemini Nano AI, advanced camera bar, and clean Android skin.', 'Android', 'Google', 950000, 5, 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&auto=format&fit=crop&q=60', false),
    ('Anker PowerCore 24K', 'Ultra-high capacity power bank with 140W fast charging and an interactive screen. Perfect for power outages in Nigeria.', 'Accessories', 'Anker', 120000, 30, 'https://images.unsplash.com/photo-1609592424109-dd9892f1b17c?w=800&auto=format&fit=crop&q=60', true),
    ('Apple AirPods Pro 2', 'Active Noise Cancellation, Adaptive Audio, and personalized Spatial Audio. Perfect accessory for your iPhone.', 'Accessories', 'Apple', 250000, 15, 'https://images.unsplash.com/photo-1588449668365-d15e397f6787?w=800&auto=format&fit=crop&q=60', true),
    ('Infinix Note 40 Pro', '70W All-Round FastCharge, 3D Curved 120Hz AMOLED Display, 108MP Super-Zoom Camera. Brand New, Local Warranty.', 'Android', 'Infinix', 310000, 20, 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=60', false);
  end if;
end $$;


-- =========================================================
-- STORAGE BUCKETS & STORAGE POLICIES
-- =========================================================
-- NOTE: In modern Supabase instances, the 'postgres' role in the SQL editor 
-- is not the owner of the 'storage' tables (owned by 'supabase_admin').
-- To prevent "must be owner of table objects" errors, these commands should 
-- be set up using the Supabase Dashboard UI instead of the SQL Editor.
-- 
-- Here is how to configure it in 3 simple steps on the Supabase Dashboard:
-- 1. Go to "Storage" in the left menu.
-- 2. Click "New Bucket", name it "product-images", and make sure to toggle "Public bucket" to ON.
-- 3. Click "Policies" on the left under Storage, select "product-images", and create the following:
--    - SELECT: Allow public read access (Select)
--    - INSERT/UPDATE/DELETE: Restrict to authenticated admin users (where `is_admin = true` in public.profiles)
-- =========================================================

/*
-- Create bucket for product-images if it does not exist
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- Create policy to allow public select/view access to product-images
create policy "Allow public read access to product images" on storage.objects
  for select using (bucket_id = 'product-images');

-- Create policy to allow admins to upload/insert product-images
create policy "Allow authenticated admin users to upload product images" on storage.objects
  for insert with check (
    bucket_id = 'product-images'
    and auth.role() = 'authenticated'
    and (
      exists (
        select 1 from public.profiles
        where profiles.id = auth.uid() and profiles.is_admin = true
      )
    )
  );

-- Create policy to allow admins to update product-images
create policy "Allow authenticated admin users to update product images" on storage.objects
  for update using (
    bucket_id = 'product-images'
    and auth.role() = 'authenticated'
    and (
      exists (
        select 1 from public.profiles
        where profiles.id = auth.uid() and profiles.is_admin = true
      )
    )
  );

-- Create policy to allow admins to delete product-images
create policy "Allow authenticated admin users to delete product images" on storage.objects
  for delete using (
    bucket_id = 'product-images'
    and auth.role() = 'authenticated'
    and (
      exists (
        select 1 from public.profiles
        where profiles.id = auth.uid() and profiles.is_admin = true
      )
    )
  );
*/

