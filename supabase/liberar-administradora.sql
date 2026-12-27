-- Execute DEPOIS de criar seu usuário em Authentication > Users.
insert into public.admins (user_id)
select id from auth.users where email = 'chicatelier.br@gmail.com'
on conflict do nothing;
select count(*) as administradoras from public.admins;  -- precisa mostrar 1
