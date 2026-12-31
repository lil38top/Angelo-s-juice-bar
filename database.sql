create table drinks (
  id bigint generated always as identity primary key,
  name text not null,
  category text not null check (category in ('juice','smoothie')),
  price numeric not null check (price > 0)
);

create table orders (
  id bigint generated always as identity primary key,
  customer_name text not null check (char_length(trim(customer_name)) between 2 and 50),
  pickup_time time not null check (pickup_time between '08:00' and '21:00'),
  items jsonb not null check (jsonb_typeof(items) = 'array'),
  total numeric not null check (total > 0),
  created_at timestamptz default now()
);

alter table drinks enable row level security;
alter table orders enable row level security;

revoke all on drinks, orders from anon, authenticated;
grant select on drinks to anon;
grant insert on orders to anon;

create policy "read menu" on drinks for select to anon using (true);
create policy "place order" on orders for insert to anon with check (true);

insert into drinks (name, category, price) values
  ('Pineapple Ginger', 'juice', 15),
  ('Sobolo', 'juice', 10),
  ('Watermelon', 'juice', 12),
  ('Banana Smoothie', 'smoothie', 20),
  ('Mango Smoothie', 'smoothie', 22);
