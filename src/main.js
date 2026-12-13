import { version } from '../package.json';
import { checkWebRegistry } from './js/version-registry.mjs';
import { bindVersionInfo } from './js/version-info.mjs';
const VERSION_CONFIG = Object.freeze({slug:'date-lotto-generator',currentVersion:version,pageUrl:'https://lotto.appsandgames.org/'});
const VERSION_WORDS = Object.freeze({
  "en": {
    "published": "Last published web version",
    "checking": "Checking public version…",
    "current": "The published web version matches this build.",
    "older": "The published web version is older than this build.",
    "newer": "A newer web release is listed.",
    "unpublished": "No published web release is listed.",
    "offline": "Public version check unavailable offline.",
    "failed": "Could not check the public version.",
    "timeout": "Public version check timed out.",
    "link": "Open official web app",
    "check": "Check for updates",
    "busy": "Checking for updates…",
    "swChecked": "Browser update check completed.",
    "swUnavailable": "Browser update check unavailable."
  },
  "hr": {
    "published": "Posljednja objavljena web-verzija",
    "checking": "Provjeravam javnu verziju…",
    "current": "Objavljena web-verzija odgovara ovom buildu.",
    "older": "Objavljena web-verzija starija je od ove verzije.",
    "newer": "Evidentirana je novija web-verzija.",
    "unpublished": "Nema evidentirane objavljene web-verzije.",
    "offline": "Javna verzija nije dostupna bez interneta.",
    "failed": "Nije moguće provjeriti javnu verziju.",
    "timeout": "Isteklo je vrijeme provjere javne verzije.",
    "link": "Otvori službenu web-aplikaciju",
    "check": "Provjeri ažuriranja",
    "busy": "Provjeravam ažuriranja…",
    "swChecked": "Provjera ažuriranja preglednika završena.",
    "swUnavailable": "Provjera ažuriranja preglednika nije dostupna."
  },
  "de": {
    "published": "Zuletzt veröffentlichte Web-Version",
    "checking": "Öffentliche Version wird geprüft…",
    "current": "Die veröffentlichte Web-Version entspricht diesem Build.",
    "older": "Die veröffentlichte Web-Version ist älter als dieser Build.",
    "newer": "Eine neuere Web-Version ist verzeichnet.",
    "unpublished": "Keine veröffentlichte Web-Version verzeichnet.",
    "offline": "Öffentliche Versionsprüfung offline nicht verfügbar.",
    "failed": "Die öffentliche Version konnte nicht geprüft werden.",
    "timeout": "Zeitüberschreitung bei der öffentlichen Versionsprüfung.",
    "link": "Offizielle Web-App öffnen",
    "check": "Nach Updates suchen",
    "busy": "Updates werden geprüft…",
    "swChecked": "Browser-Updateprüfung abgeschlossen.",
    "swUnavailable": "Browser-Updateprüfung nicht verfügbar."
  },
  "it": {
    "published": "Ultima versione web pubblicata",
    "checking": "Verifica della versione pubblica…",
    "current": "La versione web pubblicata corrisponde a questa build.",
    "older": "La versione web pubblicata è precedente a questa build.",
    "newer": "È indicata una versione web più recente.",
    "unpublished": "Nessuna versione web pubblicata indicata.",
    "offline": "Verifica della versione pubblica non disponibile offline.",
    "failed": "Impossibile verificare la versione pubblica.",
    "timeout": "Tempo scaduto durante la verifica della versione pubblica.",
    "link": "Apri l’app web ufficiale",
    "check": "Controlla aggiornamenti",
    "busy": "Controllo aggiornamenti…",
    "swChecked": "Controllo aggiornamenti del browser completato.",
    "swUnavailable": "Controllo aggiornamenti del browser non disponibile."
  },
  "es": {
    "published": "Última versión web publicada",
    "checking": "Comprobando la versión pública…",
    "current": "La versión web publicada coincide con esta compilación.",
    "older": "La versión web publicada es anterior a esta compilación.",
    "newer": "Hay una versión web más reciente registrada.",
    "unpublished": "No consta una versión web publicada.",
    "offline": "La comprobación de versión pública no está disponible sin conexión.",
    "failed": "No se pudo comprobar la versión pública.",
    "timeout": "Se agotó el tiempo de comprobación de la versión pública.",
    "link": "Abrir la aplicación web oficial",
    "check": "Buscar actualizaciones",
    "busy": "Buscando actualizaciones…",
    "swChecked": "Comprobación de actualizaciones del navegador completada.",
    "swUnavailable": "Comprobación de actualizaciones del navegador no disponible."
  },
  "fr": {
    "published": "Dernière version web publiée",
    "checking": "Vérification de la version publique…",
    "current": "La version web publiée correspond à cette version.",
    "older": "La version web publiée est antérieure à cette version.",
    "newer": "Une version web plus récente est répertoriée.",
    "unpublished": "Aucune version web publiée n’est répertoriée.",
    "offline": "Vérification de la version publique indisponible hors ligne.",
    "failed": "Impossible de vérifier la version publique.",
    "timeout": "Délai de vérification de la version publique dépassé.",
    "link": "Ouvrir l’application web officielle",
    "check": "Rechercher les mises à jour",
    "busy": "Recherche des mises à jour…",
    "swChecked": "Vérification des mises à jour du navigateur terminée.",
    "swUnavailable": "Vérification des mises à jour du navigateur indisponible."
  }
});
function refreshVersionInfo(){
  const root=document.querySelector('#lotto-version-info');
  root.replaceChildren();
  bindVersionInfo(root, VERSION_CONFIG, VERSION_WORDS[document.documentElement.lang] || VERSION_WORDS.en, checkWebRegistry);
  // Use this product's existing theme-aware Info controls.
  root.querySelector('#registry-check').className='btn';
  root.querySelector('#registry-link').className='info-brand-link';
}
import { initializePwaTitle, initializeWebInstall, registerPwa } from './js/pwa.js';
import { enhanceLanguageMenus } from './js/ag-language-menu.js';

initializePwaTitle();
registerPwa();

import { getHistory, addHistory, deleteHistory, getLanguage, setLanguage, withStorageLock } from './js/storage.js';
import { createLiveStatus } from './js/accessibility.js';
import { createClipboardHandlers } from './js/clipboard.js';
import { createInfoModalHandlers } from './js/info-modal.js';
import { createSettingsModalHandlers } from './js/settings-modal.js';
import { applyTheme, selectTheme } from './js/theme.js';
import { createBackupHandlers, createResetHandler } from './js/backup.js';
import { toggleFullscreen } from './js/fullscreen.js';
import { presets } from './data/presets.js';
import { T, WEB_INSTALL_T } from './data/translations.js';
import { hash32, mulberry32, uniqueNums, todayDMY, parseDMY, displayDate } from './js/generator.js';

const $=id=>document.getElementById(id); let currentPreset='6'; let lastResult=null;
enhanceLanguageMenus();
const webInstall = initializeWebInstall({ $, getText: () => WEB_INSTALL_T[$('language').value] || WEB_INSTALL_T.en });
$('infoVersion').textContent=version;
const announce=createLiveStatus({ $ });
const { infoTr, applyInfoLanguage, openInfo, closeInfo, handleInfoOverlayClick, handleInfoKeydown }=createInfoModalHandlers({ $ });
const { applySettingsLanguage, openSettings, closeSettings, handleSettingsOverlayClick, handleSettingsKeydown }=createSettingsModalHandlers({ $ });
const { copyResult, copyHistory, copyWallet }=createClipboardHandlers({ $, getLastResult:()=>lastResult, resultString, tr, infoTr, announce });
const { exportBackup, importBackup }=createBackupHandlers({ $, tr: infoTr, onRestore(data){$('language').value=data.language;applyTheme();applyLanguage(false)} });
$('exportBackup').onclick=exportBackup;
$('importBackup').onclick=()=>{$('backupFile').value='';$('backupFile').click()};
$('backupFile').onchange=importBackup;
$('resetStoredData').onclick=createResetHandler({ $, tr:infoTr, announce, onReset(){$('language').value='en';applyTheme();applyLanguage(false)} });
function tr(k){return (T[$('language').value]||T.en)[k]||T.en[k]||k}
function renderPresets(){ const wrap=$('presets');let buttons=[...wrap.children];if(buttons.length!==presets.length||buttons.some((b,i)=>b.dataset.preset!==presets[i].id)){wrap.innerHTML='';buttons=presets.map(p=>{const b=document.createElement('button');b.dataset.preset=p.id;b.onclick=()=>selectPreset(p.id);wrap.appendChild(b);return b})}buttons.forEach((b,i)=>{const p=presets[i],active=p.id===currentPreset;b.className='chip'+(active?' active':'');b.setAttribute('aria-pressed',String(active));b.textContent=p.id==='custom'?tr('custom'):p.label}) }
function selectPreset(id){currentPreset=id; const p=presets.find(x=>x.id===id); if(id!=='custom'){ $('mainCount').value=p.m;$('extraCount').value=p.e;$('mainMax').value=p.mm;$('extraMax').value=p.em } renderPresets()}
function validate(){const m=+$('mainCount').value,mm=+$('mainMax').value,e=+$('extraCount').value,em=+$('extraMax').value;return [m,mm,e,em].every(Number.isInteger)&&m>=1&&m<=20&&mm>=m&&mm<=99&&e>=0&&e<=10&&em>=1&&em<=99&&(e===0||em>=e)}
function generate(){if(!validate()){alert(tr('invalid'));return} let entered=$('dateInput').value.trim();if(!entered){entered=todayDMY();$('dateInput').value=entered}const parsed=parseDMY(entered);if(!parsed){alert(tr('invalidDate'));$('dateInput').focus();return}const date=parsed.display;$('dateInput').value=date;const m=+$('mainCount').value,mm=+$('mainMax').value,e=+$('extraCount').value,em=+$('extraMax').value,salt=$('salt').value.trim();const seedBase=`${parsed.iso}|${m}|${mm}|${e}|${em}|${salt}`;const main=uniqueNums(m,mm,mulberry32(hash32(seedBase+'|main')));const extra=e?uniqueNums(e,em,mulberry32(hash32(seedBase+'|extra'))):[]; lastResult={date,m,mm,e,em,salt,main,extra,created:new Date().toISOString()};renderResult();announce(`${tr('result')}: ${resultString(lastResult)}`)}
function resultString(r){return `${displayDate(r.date)} • ${r.m}${r.e?`+${r.e}`:''} • ${r.main.join(', ')}${r.e?' + '+r.extra.join(', '):''}`}
function renderResult(){const r=lastResult;if(!r)return;const balls=r.main.map(n=>`<div class="ball">${n}</div>`).join('');const extra=r.extra.length?`<div class="plus">+</div>${r.extra.map(n=>`<div class="ball extra">${n}</div>`).join('')}`:'';$('resultArea').className='';$('resultArea').innerHTML=`<div class="drawMeta"><span>${displayDate(r.date)}</span><span>${r.m}${r.e?`+${r.e}`:''} • 1–${r.mm}${r.e?` / 1–${r.em}`:''}</span></div><div class="balls">${balls}${extra}</div><div class="resultText" id="resultText">${resultString(r)}</div><div class="actions"><button class="btn secondary" id="copyBtn">${tr('copy')}</button><button class="btn secondary" id="saveBtn">${tr(getHistory().some(entry=>JSON.stringify(entry)===JSON.stringify(r))?'saved':'save')}</button></div>`;$('copyBtn').onclick=copyResult;$('saveBtn').onclick=saveResult}
function saveResult(){if(!lastResult)return;const result=lastResult;const finish=(saved,reason)=>{if(lastResult===result&&$('saveBtn'))$('saveBtn').textContent=tr(saved?'saved':'save');if(reason==='unavailable')$('storageLockNotice').hidden=false;announce(tr(reason==='unavailable'?'storageLockUnavailable':saved?'saved':'saveFailed'));renderHistory()};return withStorageLock(()=>finish(addHistory(result)),reason=>finish(false,reason))}
function deleteHistoryEntry(history,index){const finish=(ok,reason)=>{if(reason==='unavailable'){$('storageLockNotice').hidden=false;announce(tr('storageLockUnavailable'))}else if(!ok)announce(tr('deleteFailed')+' '+tr('historyRetry'));renderHistory();if(lastResult&&$('saveBtn'))$('saveBtn').textContent=tr(getHistory().some(entry=>JSON.stringify(entry)===JSON.stringify(lastResult))?'saved':'save')};return withStorageLock(()=>finish(deleteHistory(history,index)),reason=>finish(false,reason))}
function renderHistory(){const h=getHistory();$('historyWrap').hidden=!h.length;const w=$('historyList');w.innerHTML='';h.forEach((r,i)=>{const row=document.createElement('div');row.className='histItem';row.innerHTML=`<div class="histText" title="${resultString(r)}">${resultString(r)}</div><div><button class="btn mini" data-copy="${i}">${tr('copy')}</button> <button class="btn mini" data-del="${i}">${tr('delete')}</button></div>`;w.appendChild(row)});w.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>copyHistory(h[+b.dataset.copy],b));w.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>deleteHistoryEntry(h,+b.dataset.del))}
function applyLanguage(persist=true){announce.clear();document.documentElement.lang=$('language').value;const donateLanguage=['en','hr','de','it','es','fr'].includes($('language').value)?$('language').value:'en';document.querySelectorAll('#infoDonateLink, #centralDonateLink').forEach(el=>el.href='https://appsandgames.org/?lang='+donateLanguage+'#donate');document.querySelectorAll('[data-i18n]').forEach(el=>el.textContent=tr(el.dataset.i18n));document.querySelectorAll('[data-i18n-name]').forEach(el=>{const name=tr(el.dataset.i18nName);el.setAttribute('aria-label',name);el.title=name});document.querySelectorAll('[data-i18n-placeholder]').forEach(el=>el.placeholder=tr(el.dataset.i18nPlaceholder));renderPresets();if(lastResult)renderResult();renderHistory();applyInfoLanguage();refreshVersionInfo();applySettingsLanguage();webInstall.applyLanguage();if(persist)setLanguage($('language').value);else if($('language').dispatchEvent)$('language').dispatchEvent(new CustomEvent('change',{bubbles:true,detail:{programmatic:true}}))}
function reset(){announce.clear();selectPreset('6');$('salt').value='';$('dateInput').value='';lastResult=null;$('resultArea').className='empty';$('resultArea').innerHTML=`<div class="big">🎱</div><p data-i18n="empty">${tr('empty')}</p>`}

$('settingsBtn').onclick=()=>{closeInfo();openSettings()};$('settingsX').onclick=closeSettings;$('settingsClose').onclick=closeSettings;$('settingsOverlay').addEventListener('click',handleSettingsOverlayClick);document.addEventListener('keydown',handleSettingsKeydown);
$('infoBtn').onclick=()=>{closeSettings();openInfo()};$('infoX').onclick=closeInfo;$('infoClose').onclick=closeInfo;$('infoOverlay').addEventListener('click',handleInfoOverlayClick);document.addEventListener('keydown',handleInfoKeydown);const donateDialog=$('donateDialog');$('donateBtn').onclick=()=>{closeInfo();closeSettings();$('donateX').setAttribute('aria-label',infoTr('close'));donateDialog.showModal()};$('donateX').onclick=()=>donateDialog.close();donateDialog.addEventListener('close',()=>$('donateBtn').focus());
$('generateBtn').onclick=generate;$('resetBtn').onclick=reset;$('language').onchange=e=>{if(!e?.detail?.programmatic)applyLanguage()};$('themeSelect').onchange=e=>selectTheme(e.target.value);$('fullscreenBtn').onclick=toggleFullscreen;
['mainCount','mainMax','extraCount','extraMax'].forEach(id=>$(id).addEventListener('input',()=>{currentPreset='custom';renderPresets()}));
$('dateInput').addEventListener('input',e=>{let v=e.target.value.replace(/\D/g,'').slice(0,8);if(v.length>4)v=v.slice(0,2)+'/'+v.slice(2,4)+'/'+v.slice(4);else if(v.length>2)v=v.slice(0,2)+'/'+v.slice(2);e.target.value=v});
window.addEventListener('storage',event=>{if(event.key===null||['lottoHistory','lottoLang','lottoTheme'].includes(event.key)){if(event.key===null||event.key==='lottoLang')$('language').value=getLanguage();if(event.key===null||event.key==='lottoTheme')applyTheme();if(event.key===null||event.key==='lottoLang')applyLanguage(false);else{renderHistory();if(lastResult&&$('saveBtn'))$('saveBtn').textContent=tr(getHistory().some(entry=>JSON.stringify(entry)===JSON.stringify(lastResult))?'saved':'save')}}});
(function init(){$('language').value=getLanguage();applyTheme();$('dateInput').value='';applyLanguage();selectPreset('6');renderHistory()})();

if(typeof navigator.locks?.request!=='function')$('storageLockNotice').hidden=false;
