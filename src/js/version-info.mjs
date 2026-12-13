// Local Info adapter; holds only public release metadata in memory.
let busy=false,result='',lastVersion=null,swResult='',paint=()=>{};
export function bindVersionInfo(root,config,words,checkRegistry){
  const button=document.createElement('button');button.type='button';button.className='secondary-button';button.id='registry-check';
  const version=document.createElement('p');version.id='registry-version';
  const status=document.createElement('p');status.id='registry-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  const sw=document.createElement('p');sw.id='registry-sw-status';sw.setAttribute('role','status');
  const link=document.createElement('a');link.id='registry-link';link.className='info-link';link.href=config.pageUrl;link.target='_blank';link.rel='noopener noreferrer';
  root.append(button,version,status,sw,link);
  paint=()=>{
    if(!root.isConnected)return;
    button.textContent=busy?words.busy:words.check;
    button.disabled=busy;
    version.hidden=!lastVersion;
    version.textContent=lastVersion?words.published+': '+lastVersion:'';
    status.dataset.status=result;
    status.textContent=result?words[result]:'';
    sw.textContent=swResult?words[swResult]:'';
    link.textContent=words.link+' ↗';
    link.hidden=result!=='newer';
    // Existing link styles may specify display; enforce hidden independently.
    link.style.display=link.hidden?'none':'';
  };
  button.addEventListener('click',async()=>{
    if(busy)return;
    busy=true;result='checking';swResult='';paint();
    try{
      // Existing SW activates automatically; do not reload or claim a new worker exists.
      const swCheck=async()=>{
        if(!navigator.onLine||!navigator.serviceWorker)return 'swUnavailable';
        try{
          const reg=await navigator.serviceWorker.getRegistration();
          if(!reg)return 'swUnavailable';
          let timer;
          try{return await Promise.race([reg.update().then(()=> 'swChecked'),new Promise(resolve=>{timer=setTimeout(()=>resolve('swUnavailable'),12000);})]);}
          finally{clearTimeout(timer);}
        }catch{return 'swUnavailable';}
      };
      const [metadata,worker]=await Promise.all([checkRegistry({...config,online:navigator.onLine}),swCheck()]);
      result=metadata.status;swResult=worker;
      if(metadata.version)lastVersion=metadata.version;
      if(result==='unpublished')lastVersion=null;
    }catch{result='failed';swResult='swUnavailable';}
    finally{busy=false;paint();}
  });
  paint();
}
