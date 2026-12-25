import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const { reenviar } = createRequire(import.meta.url)('../utm-reenvio.js');
const LANDINGS = ['index', 'bilbao', 'bizkaia', 'pais-vasco', 'software-para-centros-de-masajes',
  'software-para-centros-de-unas', 'software-para-crossfit', 'software-para-peluquerias',
  'software-para-pilates', 'software-para-yoga'];

const heroUnas = () => {
  const html = readFileSync(path.join(raiz, 'software-para-centros-de-unas.html'), 'utf8');
  const m = html.match(/href="(https:\/\/contable\.propiedadgo\.com\/register[^"]*utm_medium=hero_[^"]*)"/);
  assert.ok(m, 'el hero de uñas existe');
  return m[1].replace(/&amp;/g, '&');
};

test('(a) la UTM de outreach sustituye la del hero y conserva product', () => {
  const u = new URL(reenviar(heroUnas(),
    '?utm_source=outreach&utm_medium=email_software-para-centros-de-unas&utm_campaign=c1'));
  assert.equal(u.searchParams.get('utm_source'), 'outreach');
  assert.equal(u.searchParams.get('utm_medium'), 'email_software-para-centros-de-unas');
  assert.equal(u.searchParams.get('utm_campaign'), 'c1');
  assert.equal(u.searchParams.get('product'), 'gym');
});

test('(a2) conserva product y plan en index', () => {
  const href = 'https://contable.propiedadgo.com/register?product=gym&plan=PRO&utm_source=pgfit_landing&utm_medium=plans_v4';
  const u = new URL(reenviar(href, '?utm_source=outreach&utm_medium=email_gimnasio&utm_campaign=c2'));
  assert.equal(u.searchParams.get('plan'), 'PRO');
  assert.equal(u.searchParams.get('product'), 'gym');
  assert.equal(u.searchParams.get('utm_source'), 'outreach');
});

test('(b) sin UTM igual', () => {
  const h = heroUnas();
  assert.equal(reenviar(h, ''), h);
  assert.equal(reenviar(h, '?foo=bar'), h);
});

test('(c) UTM inválida (script o >64) no toca', () => {
  const h = heroUnas();
  assert.equal(reenviar(h, '?utm_source=outreach&utm_medium=<script>'), h);
  assert.equal(reenviar(h, '?utm_source=outreach&utm_medium=' + 'a'.repeat(65)), h);
  assert.equal(reenviar(h, '?utm_source=' + 'a'.repeat(65)), h);
  assert.equal(reenviar(h, '?utm_source=a'.repeat(1) + '&utm_campaign=x%20y'), h);
});

test('(c2) enlaces ajenos no se tocan', () => {
  const h = 'https://otro.example.com/register?utm_source=x';
  assert.equal(reenviar(h, '?utm_source=outreach'), h);
});

test('(d) las 10 landings incluyen el script', () => {
  assert.equal(LANDINGS.length, 10);
  for (const l of LANDINGS) {
    const html = readFileSync(path.join(raiz, l + '.html'), 'utf8');
    assert.match(html, /<script src="\/utm-reenvio\.js" defer><\/script>/, l);
  }
});

test('(e) se publica: raíz servida y CSP script-src self', () => {
  const v = JSON.parse(readFileSync(path.join(raiz, 'vercel.json'), 'utf8'));
  assert.equal(v.outputDirectory, '.');
  const csp = JSON.stringify(v.headers);
  assert.match(csp, /script-src 'self'/);
});
