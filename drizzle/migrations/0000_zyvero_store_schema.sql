create type public.app_role as enum ('super_admin', 'admin');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create or replace function public.is_admin(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role in ('super_admin','admin'))
$$;

create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = auth.uid());
create policy "Super admin manages roles" on public.user_roles for all to authenticated
  using (public.has_role(auth.uid(), 'super_admin')) with check (public.has_role(auth.uid(), 'super_admin'));

-- Owner bootstrap: only the owner email gets super_admin, and only once confirmed
create or replace function public.grant_owner_role()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if lower(new.email) = 'tmed69793@gmail.com' and new.email_confirmed_at is not null then
    insert into public.user_roles (user_id, role) values (new.id, 'super_admin') on conflict do nothing;
  end if;
  return new;
end; $$;
create trigger on_auth_user_owner_role after insert or update of email_confirmed_at on auth.users
  for each row execute function public.grant_owner_role();

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;
grant all on public.categories to service_role;
alter table public.categories enable row level security;
create policy "Public read categories" on public.categories for select to anon, authenticated using (true);
create policy "Admins write categories" on public.categories for all to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  price numeric(10,2) not null default 0 check (price >= 0),
  compare_at_price numeric(10,2),
  image_url text,
  category_id uuid references public.categories(id) on delete set null,
  stock int not null default 0,
  is_active boolean not null default true,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "Public read active products" on public.products for select to anon, authenticated
  using (is_active or public.is_admin(auth.uid()));
create policy "Admins insert products" on public.products for insert to authenticated with check (public.is_admin(auth.uid()));
create policy "Admins update products" on public.products for update to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
create policy "Admins delete products" on public.products for delete to authenticated using (public.is_admin(auth.uid()));
create trigger products_touch before update on public.products for each row execute function public.touch_updated_at();

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  full_name text,
  phone text,
  city text,
  address text,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.customers to authenticated;
grant all on public.customers to service_role;
alter table public.customers enable row level security;
create policy "Admins manage customers" on public.customers for all to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('ZY-' || upper(substr(md5(random()::text), 1, 8))),
  customer_id uuid references public.customers(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  shipping_city text not null,
  shipping_address text not null,
  items jsonb not null default '[]'::jsonb,
  total numeric(10,2) not null default 0,
  payment_method text not null default 'cash_on_delivery',
  status text not null default 'pending',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, update, delete on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;
create policy "Admins read orders" on public.orders for select to authenticated using (public.is_admin(auth.uid()));
create policy "Admins update orders" on public.orders for update to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
create policy "Admins delete orders" on public.orders for delete to authenticated using (public.is_admin(auth.uid()));
create trigger orders_touch before update on public.orders for each row execute function public.touch_updated_at();

create table public.site_content (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);
grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;
grant all on public.site_content to service_role;
alter table public.site_content enable row level security;
create policy "Public read content" on public.site_content for select to anon, authenticated using (true);
create policy "Admins write content" on public.site_content for all to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

insert into public.site_content (key, value) values
  ('hero_title', 'Voir le monde autrement'),
  ('hero_subtitle', 'Lunettes, bracelets et accessoires façonnés pour ceux qui osent briller.'),
  ('announcement', 'Livraison offerte dès 500 MAD · Paiement à la livraison'),
  ('about_text', 'Zyvéro est née d''une obsession : des pièces qui racontent qui vous êtes, avant même que vous parliez.');

insert into public.categories (name, slug, description, sort_order) values
  ('Lunettes', 'lunettes', 'Montures et solaires signature', 1),
  ('Bracelets', 'bracelets', 'Acier, cuir et pierres', 2),
  ('Accessoires', 'accessoires', 'Bagues, colliers et plus', 3);

insert into public.products (name, slug, description, price, compare_at_price, image_url, category_id, stock, is_featured)
select v.name, v.slug, v.descr, v.price, v.cmp, v.img, c.id, 25, v.feat
from (values
  ('Aurum Aviator', 'aurum-aviator', 'Monture dorée, verres fumés polarisés.', 690, 850, '/images/aviator.jpg', 'lunettes', true),
  ('Noir Cat-Eye', 'noir-cat-eye', 'Acétate noir profond, silhouette féline.', 590, null, '/images/cateye.jpg', 'lunettes', true),
  ('Onyx Chain', 'onyx-chain', 'Bracelet maille acier doré, fermoir aimanté.', 390, 450, '/images/bracelet.jpg', 'bracelets', true),
  ('Sable Leather Cuff', 'sable-cuff', 'Cuir tressé et anneau laiton brossé.', 290, null, '/images/cuff.jpg', 'bracelets', false),
  ('Éclat Signet Ring', 'eclat-signet', 'Chevalière acier plaqué or 18k.', 340, null, '/images/ring.jpg', 'accessoires', true)
) as v(name, slug, descr, price, cmp, img, cat, feat)
join public.categories c on c.slug = v.cat;