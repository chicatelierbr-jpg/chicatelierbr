// Executa o SQL em um Postgres local e confere as permissões. auth/storage são simulados.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const SIMULACAO = `
create role anon; create role authenticated;
create schema auth; create table auth.users (id uuid primary key default gen_random_uuid(), email text);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('teste.uid', true), '')::uuid $$;
create schema storage;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit int, allowed_mime_types text[]);
create table storage.objects (id serial primary key, bucket_id text, name text);
alter table storage.objects enable row level security;
grant usage on schema auth, storage, public to anon, authenticated;
grant all on storage.objects to anon, authenticated; grant usage on sequence storage.objects_id_seq to anon, authenticated;`;

test('instalar.sql e regras de acesso', async () => {
  const db = new PGlite();
  await db.exec(SIMULACAO);
  const sql = readFileSync(new URL('../supabase/instalar.sql', import.meta.url), 'utf8');
  await db.exec(sql); await db.exec(sql); // repetir não pode dar erro
  await db.exec(`insert into auth.users (email) values ('chicatelier.br@gmail.com'), ('estranho@x.com')`);
  await db.exec(readFileSync(new URL('../supabase/liberar-administradora.sql', import.meta.url), 'utf8'));
  const { rows: us } = await db.query('select id, email from auth.users order by email');
  const total = (await db.query('select count(*)::int n from produtos')).rows[0].n;
  const ocultos = (await db.query('select count(*)::int n from produtos where not publicado')).rows[0].n;
  const como = async (papel, uid, f) => {
    await db.exec(`reset role; select set_config('teste.uid', '${uid || ''}', false); set role ${papel};`);
    try { return await f(); } finally { await db.exec('reset role'); }
  };
  const conta = async () => (await db.query('select count(*)::int n from produtos')).rows[0].n;
  const alterar = async () => (await db.query(`update produtos set nome = nome where slug = 'embira' returning 1`)).rows.length;
  const foto = () => db.query(`insert into storage.objects (bucket_id, name) values ('fotos', 'a.webp')`);

  for (const [papel, uid] of [['anon', null], ['authenticated', us.find((u) => u.email === 'estranho@x.com').id]]) {
    await como(papel, uid, async () => {
      assert.equal(await conta(), total - ocultos);
      await assert.rejects(db.query(`insert into produtos (slug, nome) values ('x', 'x')`));
      await assert.rejects(foto());
      await assert.rejects(db.query('select * from admins').then((r) => { if (!r.rows.length) throw new Error('vazio'); }));
    });
  }
  await como('authenticated', us.find((u) => u.email.startsWith('chic')).id, async () => {
    assert.equal(await conta(), total);
    assert.equal(await alterar(), 1);
    await db.query(`insert into produtos (slug, nome, categoria) values ('novo', 'Novo', 'casa')`);
    await foto();
  });
  await como('authenticated', us.find((u) => u.email === 'estranho@x.com').id, async () => assert.equal(await alterar(), 0));
});
