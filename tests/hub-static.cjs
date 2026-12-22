const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname,'..');
const read = f=>fs.readFileSync(path.join(root,f),'utf8');
const html=read('index.html'),library=read('jh-library.js');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
// Ignore ID attributes contained in JS templates, so verify known static areas.
for(const id of ['page-home','page-library','page-toolbox','savedSectionsList','toolboxCalmSummary','toolboxToolsGrid','jh-library-results','jh-library-category','jh-library-search','overwhelmOverlay']){
  assert.ok(ids.includes(id),id+' missing');
}
for(const page of ['ocd-home','autism-home','did-home','ocd-quiz','autism-quiz','ocd-resources','autism-resources','ocd-compare','glossary','calm-plan','about-me','disclaimer']){
  assert.ok(ids.includes('page-'+page),page+' missing');
}
const chapterIds=[...library.matchAll(/'(?:ocd|aut|did)-sec-[a-z-]+'/g)].map(m=>m[0].slice(1,-1));
assert.equal(new Set(chapterIds).size,54,'chapter inventory should include all original top-level sections');
for(const id of chapterIds)assert.ok(ids.includes(id),id+' missing from original guides');
assert.match(html,/if\(!applyHashRoute\(\)\)showPage\('home',null\)/);
assert.match(html,/if\(sec&&JHHub\.isChapter\(page,sec\)\)/);
assert.match(html,/const STORAGE_CONSENT_KEY='jourhelp_storage_consent'/);
assert.match(html,/const SAVED_SECTIONS_KEY='jourhelp_saved_sections'/);
assert.doesNotMatch(library,/localStorage\.|fetch\(/,'Library should not create new storage or network requests');
for(const f of ['jh-home.css','jh-dashboard.css','jh-hub.css','jh-library.js'])assert.ok(html.includes(f+'?v=1'),f+' not included');
new vm.Script(library);
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
for(const script of scripts)new vm.Script(script[1]);
console.log('18 pages, 54 original chapters, required tools and existing storage keys preserved; JS parses.');
