import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
import { test } from 'node:test';

const load = source => import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
const generatorSource = readFileSync('src/js/generator.js', 'utf8');
const generatorUrl = `data:text/javascript;base64,${Buffer.from(generatorSource).toString('base64')}`;
const storage = await load(readFileSync('src/js/storage.js', 'utf8').replace("'./generator.js'", `'${generatorUrl}'`));
const generator = await import(generatorUrl);
const { T } = await load(readFileSync('src/data/translations.js', 'utf8'));
const valid = { date: '17/09/2026', m: 6, mm: 49, e: 0, em: 12, salt: '',
  main: [1, 2, 3, 4, 5, 6], extra: [], created: '2026-09-17T12:00:00.000Z' };
let data;
function reset(raw) {
  data = new Map(raw === undefined ? [] : [['lottoHistory', raw]]);
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value)
  } });
}

test('empty, malformed and wrong-shaped storage', () => {
  for (const raw of [undefined, '', '{', '{}', 'null', '[{}]', '[null,1,"x",[]]']) {
    reset(raw);
    assert.deepEqual(storage.getHistory(), []);
  }
});

test('existing records retain fields, order and both date formats; filter before limit', () => {
  const records = Array.from({ length: 35 }, (_, i) => ({ ...valid, salt: String(i),
    date: i % 2 ? '2026-09-17' : valid.date, customField: i }));
  reset(JSON.stringify([{}, ...records]));
  assert.deepEqual(storage.getHistory(), records.slice(0, 30));
  assert.equal(storage.addHistory(valid), true);
  assert.deepEqual(storage.getHistory(), [valid, ...records.slice(0, 29)]);
});

test('reject incomplete, nonnumeric, out-of-range and duplicate records', () => {
  const invalid = [null, {}, { ...valid, date: 42 }, { ...valid, main: null },
    { ...valid, main: [1, 2, 3, 4, 5, '6'] }, { ...valid, main: [0, 2, 3, 4, 5, 6] },
    { ...valid, main: [1, 1, 3, 4, 5, 6] }, { ...valid, main: [1, 2, 3, 4, 5, 50] },
    { ...valid, m: 0 }, { ...valid, m: 21 }, { ...valid, mm: 100 },
    { ...valid, e: -1 }, { ...valid, e: 11 }, { ...valid, em: 0 },
    { ...valid, extra: {} }, { ...valid, salt: null }, { ...valid, created: null }];
  reset(JSON.stringify([...invalid, valid, ...invalid, valid]));
  assert.deepEqual(storage.getHistory(), [valid, valid]);
});

test('History date validation accepts both real calendar formats and the supported year range', () => {
  const accepted = ['29/02/2024', '2024-02-29', '17/09/2026', '2026-09-17',
    '28/02/1900', '1900-02-28', '29/02/2000', '2000-02-29', '01/01/1000', '9999-12-31'];
  const rejected = ['29/02/2023', '2023-02-29', '29/02/1900', '1900-02-29',
    '31/02/2026', '2026-02-30', '31/04/2026', '2026-04-31', '2026-13-01',
    '00/01/2026', '01/00/2026', '2026-00-01', '2026-01-00', '01/01/0999', '10000-01-01'];
  for (const date of accepted) assert.equal(storage.validHistoryEntry({ ...valid, date }), true, date);
  for (const date of rejected) assert.equal(storage.validHistoryEntry({ ...valid, date }), false, date);
});

test('created validation accepts real ISO timestamps and rejects invalid values without normalization', () => {
  for (const created of ['2026-09-18T12:00:00.000Z', '2024-02-29T23:59:59Z', '2000-02-29T12:00:00+01:00']) {
    assert.equal(storage.validHistoryEntry({ ...valid, created }), true, created);
  }
  for (const created of ['not-a-date', '', '2026-02-30T12:00:00.000Z', '2023-02-29T12:00:00Z',
    '2026-13-01T12:00:00Z', '2026-09-18T24:00:00Z', '2026-09-18T12:60:00Z',
    '2026-09-18', 0, null, {}, []]) {
    assert.equal(storage.validHistoryEntry({ ...valid, created }), false, String(created));
  }
});

test('normal Save/Delete and theme/language round trips', () => {
  reset();
  assert.equal(storage.getTheme(), 'system');
  assert.equal(storage.getLanguage(), 'en');
  assert.equal(storage.addHistory(valid), true);
  const history = storage.getHistory();
  assert.deepEqual(history, [valid]);
  assert.equal(storage.deleteHistory(history, 0), true);
  assert.deepEqual(storage.getHistory(), []);
  assert.equal(storage.setTheme('light'), true);
  assert.equal(storage.setLanguage('hr'), true);
  assert.equal(storage.getTheme(), 'light');
  assert.equal(storage.getLanguage(), 'hr');
  assert.deepEqual([...data.keys()], ['lottoHistory', 'lottoTheme', 'lottoLang']);
});

test('language storage accepts only the six supported values', () => {
  for (const language of ['en', 'hr', 'de', 'it', 'es', 'fr', '', 'HR', ' hr', 'hr ', 'constructor']) {
    reset();
    data.set('lottoLang', language);
    assert.equal(storage.getLanguage(), ['en', 'hr', 'de', 'it', 'es', 'fr'].includes(language) ? language : 'en');
    assert.equal(data.get('lottoLang'), language, 'reading must not write');
  }
});

test('actual language initialization and change handler restore and persist the selection', () => {
  const source = readFileSync('src/main.js', 'utf8');
  const lines = source.split('\n');
  const elements = new Map();
  const context = vm.createContext({ ...storage, lastResult: null, announce: { clear() {} },
    $: id => { if (!elements.has(id)) elements.set(id, { value: '' }); return elements.get(id); },
    document: { documentElement: {}, querySelectorAll: () => [] },
    applyTheme() {}, renderPresets() {}, renderHistory() {}, applyInfoLanguage() {}, refreshVersionInfo() {}, applySettingsLanguage() {}, webInstall: { applyLanguage() {} },
    selectPreset() {}, generate() {}, reset() {}, selectTheme() {}, toggleFullscreen() {} });
  vm.runInContext(lines.find(line => line.startsWith('function applyLanguage(')), context);
  vm.runInContext(lines.find(line => line.startsWith("$('generateBtn').onclick=")), context);
  const init = lines.find(line => line.startsWith('(function init()'));
  for (const saved of [undefined, 'hr', 'de', 'it', 'es', 'en', 'fr']) {
    reset();
    if (saved !== undefined) data.set('lottoLang', saved);
    const operations = [];
    localStorage.getItem = key => { operations.push(`read:${key}`); return data.get(key) ?? null; };
    localStorage.setItem = (key, value) => { operations.push(`write:${key}`); data.set(key, value); };
    vm.runInContext(init, context);
    const expected = saved === undefined ? 'en' : saved;
    assert.equal(elements.get('language').value, expected);
    assert.equal(context.document.documentElement.lang, expected);
    assert.equal(data.get('lottoLang'), expected);
    assert.deepEqual(operations, ['read:lottoLang', 'write:lottoLang']);
  }
  reset();
  localStorage.getItem = () => { throw new DOMException('Blocked', 'SecurityError'); };
  assert.doesNotThrow(() => vm.runInContext(init, context));
  assert.equal(elements.get('language').value, 'en');
  assert.equal(context.document.documentElement.lang, 'en');
  reset();
  for (const language of ['hr', 'de', 'it', 'es', 'en', 'fr']) {
    elements.get('language').value = language;
    elements.get('language').onchange();
    assert.equal(data.get('lottoLang'), language);
    elements.get('language').value = '';
    vm.runInContext(init, context);
    assert.equal(elements.get('language').value, language);
    assert.equal(context.document.documentElement.lang, language);
  }
});

test('SecurityError from getItem or localStorage getter and unavailable storage', () => {
  for (const mode of ['getItem', 'getter', 'missing']) {
    reset();
    const fail = () => { throw new DOMException('Blocked', 'SecurityError'); };
    if (mode === 'getItem') localStorage.getItem = fail;
    if (mode === 'getter') Object.defineProperty(globalThis, 'localStorage', { configurable: true, get: fail });
    if (mode === 'missing') delete globalThis.localStorage;
    assert.deepEqual(storage.getHistory(), []);
    assert.equal(storage.getTheme(), 'system');
    assert.equal(storage.getLanguage(), 'en');
    if (mode !== 'getItem') assert.equal(storage.addHistory(valid), false);
  }
});

test('write failures report false and preserve persisted and caller history', () => {
  for (const name of ['SecurityError', 'QuotaExceededError']) {
    reset(JSON.stringify([valid]));
    const history = storage.getHistory();
    localStorage.setItem = () => { throw new DOMException('Blocked', name); };
    assert.equal(storage.addHistory({...valid,salt:'unsaved'}), false);
    assert.equal(storage.deleteHistory(history, 0), false);
    assert.equal(storage.setTheme('light'), false);
    assert.equal(storage.setLanguage('hr'), false);
    assert.deepEqual(history, [valid]);
    assert.deepEqual(storage.getHistory(), [valid]);
  }
});

test('History delete failure message is complete and natural in all six languages', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(T).map(([language, translations]) =>
    [language, translations.deleteFailed])), {
    en: 'Could not delete the saved combination.',
    hr: 'Spremljena kombinacija nije mogla biti obrisana.',
    it: 'Impossibile eliminare la combinazione salvata.',
    de: 'Die gespeicherte Kombination konnte nicht gelöscht werden.',
    es: 'No se pudo eliminar la combinación guardada.',
    fr: 'Impossible de supprimer la combinaison enregistrée.'
  });
});

test('actual Save/History handlers: corrupt history renders safely; failed save resets Saved', () => {
  const source = readFileSync('src/main.js', 'utf8');
  const elements = new Map();
  const element = () => ({ textContent: '', innerHTML: '', rows: [],
    appendChild(row) { this.rows.push(row); }, querySelectorAll() { return []; } });
  const announcements = [];
  const context = vm.createContext({ announce: message => announcements.push(message), ...storage, withStorageLock:(fn)=>fn(), displayDate: generator.displayDate,
    lastResult: valid, tr: key => key,
    $: id => { if (!elements.has(id)) elements.set(id, element()); return elements.get(id); },
    document: { createElement: element } });
  for (const name of ['resultString', 'saveResult', 'renderHistory']) {
    vm.runInContext(source.split('\n').find(line => line.startsWith(`function ${name}(`)), context);
  }
  for (const raw of ['{', '{}', 'null', '[{}]']) {
    reset(raw);
    vm.runInContext('renderHistory()', context);
    assert.equal(elements.get('historyWrap').hidden, true);
  }
  reset();
  vm.runInContext('saveResult()', context);
  assert.equal(elements.get('saveBtn').textContent, 'saved');
  assert.deepEqual(announcements, ['saved']);
  assert.equal(elements.get('historyWrap').hidden, false);
  assert.match(elements.get('historyList').rows[0].innerHTML, /1, 2, 3, 4, 5, 6/);
  context.lastResult = {...valid, salt:'new unsaved result'};
  localStorage.setItem = () => { throw new DOMException('Full', 'QuotaExceededError'); };
  vm.runInContext('saveResult()', context);
  assert.equal(elements.get('saveBtn').textContent, 'save');
  assert.deepEqual(announcements, ['saved', 'saveFailed']);
  assert.deepEqual(storage.getHistory(), [valid]);
});

test('Lotto regression against pinned public baseline: presets, custom boundaries, dates and salts', async () => {
  const baselineSource = readFileSync('tests/fixtures/lotto-generator-7ec720a.js', 'utf8');
  assert.equal(createHash('sha256').update(baselineSource).digest('hex'), 'a8a2c5fdaf65312cfa2530b8bb5fb7ef33221bc80232b794272e463e8b825ffc');
  const baseline = await load(baselineSource);
  for (const name of ['hash32', 'mulberry32', 'uniqueNums']) {
    assert.equal(generator[name].toString(), baseline[name].toString(), `${name} implementation changed`);
  }
  const { presets } = await load(readFileSync('src/data/presets.js', 'utf8'));
  const configurations = [...presets, { m: 1, mm: 1, e: 0, em: 1 },
    { m: 20, mm: 99, e: 10, em: 99 }, { m: 20, mm: 20, e: 10, em: 10 }];
  const draw = (g, p, date, salt) => {
    const parsed = g.parseDMY(date);
    const seed = `${parsed.iso}|${p.m}|${p.mm}|${p.e}|${p.em}|${salt}`;
    return [g.uniqueNums(p.m, p.mm, g.mulberry32(g.hash32(seed + '|main'))),
      p.e ? g.uniqueNums(p.e, p.em, g.mulberry32(g.hash32(seed + '|extra'))) : []];
  };
  let count = 0;
  for (const p of configurations) for (const date of ['01/01/1000', '29/02/2024', '17/09/2026', '31/12/9999']) {
    for (const salt of ['', 'test', 'ČćŽž🎱']) {
      assert.deepEqual(draw(generator, p, date, salt), draw(baseline, p, date, salt));
      count++;
    }
  }
  assert.equal(count, 120);
  for (const date of ['29/02/2023', '00/01/2026', '31/04/2026', '01/01/0999']) {
    assert.equal(generator.parseDMY(date), null);
  }
});

test('stale history deletion never overwrites a newer save or resurrects reset data', () => {
  reset(JSON.stringify([valid]));
  const stale = storage.getHistory();
  const newer = {...valid, salt:'new'};
  assert.equal(storage.addHistory(newer),true);
  assert.equal(storage.deleteHistory(stale,0),false);
  assert.deepEqual(storage.getHistory(),[newer,valid]);
  assert.equal(storage.deleteHistory(storage.getHistory(),1),true);
  assert.deepEqual(storage.getHistory(),[newer]);
  data.delete('lottoHistory');
  assert.equal(storage.deleteHistory(stale,0),false);
  assert.equal(data.has('lottoHistory'),false);
  data.set('lottoHistory',JSON.stringify([newer]));
  assert.equal(storage.deleteHistory(stale,0),false);
  assert.deepEqual(storage.getHistory(),[newer]);
});
test('saved result is idempotent; read errors cannot overwrite existing history', () => {
  reset(JSON.stringify([valid]));
  assert.equal(storage.addHistory(valid),true);
  assert.deepEqual(storage.getHistory(),[valid]);
  const raw=data.get('lottoHistory');
  localStorage.getItem=()=>{throw Error('read blocked')};
  assert.equal(storage.addHistory({...valid,salt:'new'}),false);
  assert.equal(storage.deleteHistory([valid],0),false);
  assert.equal(data.get('lottoHistory'),raw);
});
test('out of range deletion does not rewrite storage', () => {
  reset(JSON.stringify([valid]));
  for(const i of [-1,1,NaN,0.5]) assert.equal(storage.deleteHistory([valid],i),false);
  assert.deepEqual(storage.getHistory(),[valid]);
});

test('Lock helper rejects missing/throwing/rejecting lock implementations without running mutations',async()=>{
 const descriptor=Object.getOwnPropertyDescriptor(globalThis,'navigator');
 try{
  for(const locks of [undefined,{}, {request(){throw Error('lock')}}, {request(){return Promise.reject(Error('lock'))}}]){
   Object.defineProperty(globalThis,'navigator',{configurable:true,value:{locks}});
   let calls=0;
   const reason=await storage.withStorageLock(()=>{calls++;return true},r=>r);
   assert.equal(reason,typeof locks?.request==='function'?'lockFailed':'unavailable');assert.equal(calls,0);
  }
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:{}});
  assert.equal(storage.withStorageLock(()=>42,()=>0,{readOnly:true}),42);
 }finally{if(descriptor)Object.defineProperty(globalThis,'navigator',descriptor);else delete globalThis.navigator}
});
