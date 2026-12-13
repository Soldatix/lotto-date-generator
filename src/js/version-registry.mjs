/** Read-only public version metadata. No form input, credentials or telemetry. */
const ORIGIN = 'https://appsandgames.org';
const MAX_BYTES = 65536;
const versionParts = v => typeof v === 'string' && /^(?:0|[1-9]\d{0,7})(?:\.(?:0|[1-9]\d{0,7})){2}$/.test(v) ? v.split('.').map(Number) : null;
export function compareWebVersions(a,b) {
  const x=versionParts(a), y=versionParts(b);
  if (!x || !y) throw new TypeError('Invalid web version');
  for (let i=0;i<3;i++) if(x[i]!==y[i]) return x[i]>y[i]?1:-1;
  return 0;
}
export function parseWebManifest(j,{slug,currentVersion,pageUrl}) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !versionParts(currentVersion)) throw new TypeError('Invalid product configuration');
  if (!j || typeof j !== 'object' || Array.isArray(j) || j.schemaVersion!==1 || j.productId!=='apps-games-'+slug ||
      !j.platforms || typeof j.platforms!=='object' || Array.isArray(j.platforms)) throw new TypeError('Invalid manifest');
  const v=j.platforms.webPwa;
  if (!v || typeof v!=='object' || Array.isArray(v) || !versionParts(v.version) || typeof v.published!=='boolean') throw new TypeError('Invalid channel');
  if (!v.published) return {status:'unpublished'};
  const expected=new URL(pageUrl);
  if(expected.protocol!=='https:' || expected.username || expected.password || expected.search || expected.hash ||
     typeof v.pageUrl!=='string' || v.pageUrl!==expected.href) throw new TypeError('Invalid public URL');
  const comparison=compareWebVersions(v.version,currentVersion);
  return {status:comparison>0?'newer':comparison<0?'older':'current',version:v.version,pageUrl:expected.href};
}
export async function checkWebRegistry({slug,currentVersion,pageUrl,online=true,fetchImpl=globalThis.fetch,timeoutMs=12000}={}) {
  if(!online) return {status:'offline'};
  if(typeof fetchImpl!=='function' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !versionParts(currentVersion)) return {status:'failed'};
  const url=ORIGIN+'/downloads/'+slug+'/versions.json';
  const controller=new AbortController();
  let timedOut=false;
  const timer=setTimeout(()=>{timedOut=true;controller.abort();},timeoutMs);
  let reader;
  try {
    const response=await fetchImpl(url,{method:'GET',mode:'cors',credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',headers:{Accept:'application/json'},signal:controller.signal});
    if(response.status!==200 || response.redirected || (response.url && response.url!==url) ||
        (response.headers.get('Content-Type')||'').split(';')[0].trim().toLowerCase()!=='application/json') throw new Error('Invalid response');
    const length=response.headers.get('Content-Length');
    if(length!==null && (!/^\d+$/.test(length) || Number(length)>MAX_BYTES)) throw new Error('Invalid length');
    if(!response.body || typeof response.body.getReader!=='function') throw new Error('No bounded stream');
    reader=response.body.getReader();
    const decoder=new TextDecoder('utf-8',{fatal:true});
    let size=0, text='';
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      size+=value.byteLength;
      if(size>MAX_BYTES)throw new Error('Size limit');
      text+=decoder.decode(value,{stream:true});
    }
    text+=decoder.decode();
    if(timedOut) return {status:'timeout'};
    return parseWebManifest(JSON.parse(text),{slug,currentVersion,pageUrl});
  }catch{
    controller.abort();
    if(reader)void reader.cancel().catch(()=>{});
    return {status:timedOut?'timeout':'failed'};
  }finally{
    clearTimeout(timer);
    if(reader)try{reader.releaseLock();}catch{}
  }
}
