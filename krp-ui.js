/* KRP responsive navigation + shared theme preference. No API calls. */
(function(){
  'use strict';
  const root=document.documentElement,body=document.body,key='krp-premium-theme';
  const $=s=>document.querySelector(s);
  function stored(){try{return localStorage.getItem(key)}catch{return null}}
  function save(mode){try{localStorage.setItem(key,mode)}catch{}}
  function dark(){return root.classList.contains('krp-dark-theme')}
  function syncTheme(){document.querySelectorAll('[data-theme-toggle]').forEach(b=>{
    b.setAttribute('aria-pressed',String(dark()));
    b.setAttribute('aria-label',dark()?'Switch to light theme':'Switch to dark theme');
    b.title=dark()?'Light mode':'Dark mode';
    const icon=b.querySelector('[data-theme-icon]');if(icon)icon.textContent=dark()?'☀':'☾';
  });}
  function apply(mode){root.classList.toggle('krp-dark-theme',mode==='dark');root.classList.toggle('krp-light-theme',mode!=='dark');syncTheme()}
  const pref=stored();
  if(pref==='dark'||pref==='light')apply(pref);
  else if(!root.classList.contains('krp-dark-theme')&&!root.classList.contains('krp-light-theme'))apply('dark');
  else syncTheme();
  document.addEventListener('click',e=>{
    const toggle=e.target.closest('[data-theme-toggle]');
    if(toggle){const next=dark()?'light':'dark';
      /* Keep the original global theme implementation in sync when supplied. */
      if(typeof window.toggleKrpTheme==='function'){try{window.toggleKrpTheme()}catch{}}
      apply(next);save(next);
    }
  });
  const drawer=$('#sideNav'),opener=$('#krpMenuToggle'),closer=$('#krpMenuClose'),backdrop=$('#krpNavBackdrop');
  if(!drawer||!opener||!backdrop)return;
  const small=window.matchMedia('(max-width: 900px)');
  let opened=false,restoreFocus=null;
  function setNav(open,focus=true){
    opened=!!open&&small.matches;
    body.classList.toggle('krp-nav-open',opened);
    drawer.classList.toggle('drawer-open',opened);
    backdrop.hidden=!opened;
    opener.setAttribute('aria-expanded',String(opened));
    drawer.inert=small.matches&&!opened;
    drawer.setAttribute('aria-hidden',String(small.matches&&!opened));
    if(opened){restoreFocus=document.activeElement;if(focus)closer?.focus()}
    else if(focus&&restoreFocus){restoreFocus.focus();restoreFocus=null}
  }
  setNav(false,false);
  opener.addEventListener('click',()=>setNav(!opened));
  closer?.addEventListener('click',()=>setNav(false));
  backdrop.addEventListener('click',()=>setNav(false));
  document.querySelectorAll('[data-more]').forEach(b=>b.addEventListener('click',()=>setNav(true)));
  drawer.addEventListener('click',e=>{if(e.target.closest('.nav-i')&&small.matches)setNav(false,true)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      if(opened){setNav(false);return}
      const modal=document.querySelector('.modal.open');
      if(modal){modal.classList.remove('open');return}
    }
    if(e.key==='Tab'&&opened){
      const focusables=[...drawer.querySelectorAll('button:not([disabled]),a[href]')].filter(el=>el.getClientRects().length);
      const first=focusables[0],last=focusables[focusables.length-1];if(!first)return;
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
    }
  });
  small.addEventListener?.('change',()=>setNav(false,false));
})();
