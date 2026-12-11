-- Outreach pe LinkedIn către conexiuni (doar admin).
-- Trimiterea rămâne manuală: aplicația pregătește mesajul, omul îl lipește și apasă Send în LinkedIn.
-- Nimic de aici nu vorbește cu LinkedIn.

-- ---------------------------------------------------------------------------
-- Tabele
-- ---------------------------------------------------------------------------

create table public.li_leads (
  id uuid primary key default gen_random_uuid(),
  first_name text not null default '',
  last_name text not null default '',
  profile_url text not null unique check (profile_url ~ '^https://www\.linkedin\.com/'),
  -- Emailul din export NU se folosește pentru cold email fără aviz juridic (Legea 506/2004).
  email text,
  company text,
  position text,
  connected_on date,
  segment text,
  website text,
  research_summary text,
  hook text,
  score smallint check (score between 0 and 100),
  status text not null default 'nou'
    check (status in ('nou', 'cercetat', 'draft', 'aprobat', 'trimis', 'a_raspuns', 'intalnire', 'neinteresat', 'nu_contacta')),
  do_not_contact boolean not null default false,
  note text,
  creat_la timestamptz not null default now()
);
create index li_leads_status_idx on public.li_leads (status);
create index li_leads_segment_idx on public.li_leads (segment);

create table public.li_mesaje (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.li_leads (id) on delete cascade,
  pas smallint not null check (pas between 1 and 4),
  draft_text text,
  final_text text,
  prompt_version text,
  status text not null default 'draft' check (status in ('draft', 'aprobat', 'trimis', 'sarit', 'anulat')),
  programat_pentru date,
  trimis_la timestamptz,
  creat_la timestamptz not null default now(),
  unique (lead_id, pas)
);
create index li_mesaje_coada_idx on public.li_mesaje (status, programat_pentru);

create table public.li_raspunsuri (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.li_leads (id) on delete cascade,
  text text,
  tip text not null check (tip in ('pozitiv', 'neutru', 'negativ', 'opt_out')),
  intalnire_la timestamptz,
  creat_la timestamptz not null default now()
);
create index li_raspunsuri_lead_idx on public.li_raspunsuri (lead_id);

-- Un singur rând cu setările. Secvența: primul mesaj + 3 follow-up-uri (ultimul schimbă subiectul),
-- la zilele din zile_follow_up, numărate de la primul mesaj.
create table public.li_setari (
  id smallint primary key default 1 check (id = 1),
  plafon_zilnic smallint not null default 20 check (plafon_zilnic between 1 and 50),
  zile_follow_up smallint[] not null default '{3,8,21}' check (array_length(zile_follow_up, 1) = 3),
  actualizat_la timestamptz not null default now()
);
insert into public.li_setari (id) values (1) on conflict do nothing;

-- ---------------------------------------------------------------------------
-- RLS: doar adminul vede și modifică ceva.
-- ---------------------------------------------------------------------------

alter table public.li_leads enable row level security;
alter table public.li_mesaje enable row level security;
alter table public.li_raspunsuri enable row level security;
alter table public.li_setari enable row level security;
revoke all on public.li_leads, public.li_mesaje, public.li_raspunsuri, public.li_setari from anon;

create policy "li_leads: doar adminul" on public.li_leads
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "li_mesaje: doar adminul" on public.li_mesaje
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "li_raspunsuri: doar adminul" on public.li_raspunsuri
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "li_setari: adminul citește" on public.li_setari
  for select to authenticated using (public.is_admin());
create policy "li_setari: adminul modifică" on public.li_setari
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Reguli de siguranță
-- ---------------------------------------------------------------------------

-- Cine a cerut să nu mai fie contactat: toate mesajele netrimise se anulează.
create or replace function public.li_leads_dupa_actualizare()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.do_not_contact and not old.do_not_contact then
    update public.li_mesaje set status = 'anulat'
      where lead_id = new.id and status in ('draft', 'aprobat');
  end if;
  return new;
end;
$$;

create trigger li_leads_dupa_actualizare
  after update of do_not_contact on public.li_leads
  for each row execute function public.li_leads_dupa_actualizare();

-- Un mesaj nu poate fi aprobat sau trimis la cineva marcat „nu contacta”.
create or replace function public.li_mesaje_verifica()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.status in ('aprobat', 'trimis')
     and exists (select 1 from public.li_leads where id = new.lead_id and do_not_contact) then
    raise exception 'NU_CONTACTA' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger li_mesaje_verifica
  before insert or update of status on public.li_mesaje
  for each row execute function public.li_mesaje_verifica();

-- Prima zi lucrătoare începând cu data dată (sâmbăta și duminica trec pe luni).
create or replace function public.li_zi_lucratoare(p_data date)
returns date
language sql
immutable
set search_path = public
as $$
  select case extract(isodow from p_data)
    when 6 then p_data + 2
    when 7 then p_data + 1
    else p_data
  end;
$$;

-- ---------------------------------------------------------------------------
-- Acțiuni din ecranul de trimitere
-- ---------------------------------------------------------------------------

-- Mesajul a fost trimis manual în LinkedIn: îl marchez și pregătesc pasul următor
-- (ziua 3, 8 și 21 după primul mesaj, din li_setari), dacă lead-ul n-a răspuns.
create or replace function public.li_marcheaza_trimis(p_mesaj uuid)
returns void
language plpgsql
set search_path = public
as $$
declare
  m public.li_mesaje;
  zile smallint[];
  azi date := (now() at time zone 'Europe/Bucharest')::date;
  baza date;
  data_urm date;
begin
  if not public.is_admin() then
    raise exception 'Acces interzis' using errcode = '42501';
  end if;

  update public.li_mesaje
    set status = 'trimis', trimis_la = now(), final_text = coalesce(final_text, draft_text)
    where id = p_mesaj and status = 'aprobat'
    returning * into m;
  if m.id is null then
    raise exception 'MESAJ_INDISPONIBIL' using errcode = 'P0001';
  end if;

  update public.li_leads set status = 'trimis'
    where id = m.lead_id and status not in ('a_raspuns', 'intalnire', 'neinteresat', 'nu_contacta');

  if m.pas >= 4
     or exists (select 1 from public.li_raspunsuri where lead_id = m.lead_id)
     or exists (select 1 from public.li_leads where id = m.lead_id and do_not_contact) then
    return;
  end if;

  select zile_follow_up into zile from public.li_setari where id = 1;
  zile := coalesce(zile, '{3,8,21}');
  select (trimis_la at time zone 'Europe/Bucharest')::date into baza
    from public.li_mesaje where lead_id = m.lead_id and pas = 1;
  baza := coalesce(baza, azi);
  data_urm := public.li_zi_lucratoare(greatest(baza + zile[m.pas], azi + 1));

  insert into public.li_mesaje (lead_id, pas, status, programat_pentru)
    values (m.lead_id, m.pas + 1, 'draft', data_urm)
    on conflict (lead_id, pas) do nothing;
end;
$$;

-- Lead-ul a răspuns: salvez răspunsul, opresc follow-up-urile și mut lead-ul în statusul potrivit.
create or replace function public.li_inregistreaza_raspuns(
  p_lead uuid,
  p_tip text,
  p_text text default null,
  p_intalnire boolean default false
)
returns void
language plpgsql
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Acces interzis' using errcode = '42501';
  end if;

  insert into public.li_raspunsuri (lead_id, tip, text, intalnire_la)
    values (p_lead, p_tip, nullif(trim(coalesce(p_text, '')), ''), case when p_intalnire then now() end);

  update public.li_mesaje set status = 'anulat'
    where lead_id = p_lead and status in ('draft', 'aprobat');

  update public.li_leads set
    status = case
      when p_tip = 'opt_out' then 'nu_contacta'
      when p_intalnire then 'intalnire'
      when p_tip = 'negativ' then 'neinteresat'
      else 'a_raspuns'
    end,
    do_not_contact = do_not_contact or p_tip = 'opt_out'
  where id = p_lead;
end;
$$;

revoke execute on function public.li_marcheaza_trimis(uuid) from anon;
revoke execute on function public.li_inregistreaza_raspuns(uuid, text, text, boolean) from anon;
revoke execute on function public.li_zi_lucratoare(date) from anon;
