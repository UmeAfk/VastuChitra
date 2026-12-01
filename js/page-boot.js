// Keep the document covered until its real configuration and restored view are painted.
(() => {
  const root=document.documentElement;
  const admin=/\/admin(?:\.html)?\/?$/.test(location.pathname);
  const key='vastuchitra-first-paint-'+(admin?'admin':'launcher');
  try{
    const colour=sessionStorage.getItem(key);
    if(/^rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)$|^#[0-9a-f]{6}$/i.test(colour||''))root.style.setProperty('--boot-background',colour);
  }catch{}
  function rememberColour(){
    if(!document.body)return;
    try{const style=getComputedStyle(document.body);const target=style.getPropertyValue?.('--bg')?.trim();sessionStorage.setItem(key,/^#[0-9a-f]{6}$/i.test(target||'')?target:style.backgroundColor);}catch{}
  }
  window.addEventListener('pagehide',rememberColour);
  window.addEventListener('client-theme-changed',()=>{if(!root.classList.contains('page-booting'))rememberColour();});
  let pending=null;
  const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
  window.VASTU_BOOT={
    finish(){
      if(pending)return pending;
      pending=(async()=>{
        const logo=document.querySelector(admin?'.admin-header-logo':'.launcher-logo');
        const logoReady=logo?.decode?logo.decode().catch(()=>{}):Promise.resolve();
        let timer;
        await Promise.race([Promise.all([document.fonts?.ready||Promise.resolve(),logoReady]),new Promise(resolve=>{timer=setTimeout(resolve,1500);})]);
        clearTimeout(timer);
        // Let scroll restoration, responsive layout and the correct palette settle off-screen.
        await frame();await frame();
        rememberColour();
        root.classList.remove('page-booting');
      })();
      return pending;
    }
  };
})();
