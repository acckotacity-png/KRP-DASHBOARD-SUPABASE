/* KRP v2 - har Search box ke andar X (saaf karo). Khali box mein chhupa,
   kuch likhte hi dikhta hai. Purane alag-alag X chhupa deta hai. */
(function(){
  'use strict';
  if(window.__krpSearchX)return;window.__krpSearchX=true;
  const css=document.createElement('style');
  css.textContent=`
.krp-x{all:initial;position:absolute!important;box-sizing:border-box;width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:6;background:#dfe6eb;color:#5c6b77;transition:background .15s,color .15s}
.krp-x svg{width:11px;height:11px;display:block;pointer-events:none}
.krp-x.on{background:#d92d20;color:#fff}.krp-x.on:hover{background:#b42318}
.krp-x:focus-visible{outline:2px solid #0ea982;outline-offset:1px}
html.krp-dark-theme .krp-x{background:#33475a;color:#c9d6e2}html.krp-dark-theme .krp-x.on{background:#e5484d;color:#fff}
.krp-x[hidden]{display:none}
input.krp-has-x{padding-right:38px!important}
input.krp-has-x::-webkit-search-cancel-button{display:none!important}
.notepad-search-clear,.search-clear,.search-clear-btn,#searchClear,#clearSearch{display:none!important}`;
  document.head.appendChild(css);
  function add(input){
    if(input.dataset.krpX)return;
    input.dataset.krpX='1';input.classList.add('krp-has-x');
    const x=document.createElement('span');
    x.className='krp-x';x.setAttribute('role','button');x.tabIndex=0;x.title='Search saaf karein';x.setAttribute('aria-label','Search saaf karein');
    x.innerHTML='<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1.5 1.5l9 9M10.5 1.5l-9 9" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
    function sync(){
      if(x.previousElementSibling!==input)input.after(x);
      x.classList.toggle('on',!!input.value);
      x.hidden=!input.value||!input.offsetWidth;if(x.hidden)return;
      const p=input.parentElement;
      if(getComputedStyle(p).position==='static')p.style.position='relative';
      const a=input.getBoundingClientRect(),b=p.getBoundingClientRect();
      x.style.left=(a.right-b.left-p.clientLeft+p.scrollLeft-31)+'px';
      x.style.top=(a.top-b.top-p.clientTop+p.scrollTop+(a.height-24)/2)+'px';
    }
    function clear(){
      input.value='';
      input.dispatchEvent(new Event('input',{bubbles:true}));
      input.dispatchEvent(new Event('change',{bubbles:true}));
      sync();input.focus();
    }
    ['input','change','focus','blur'].forEach(e=>input.addEventListener(e,sync));
    x.addEventListener('mousedown',e=>e.preventDefault());
    x.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();clear()});
    x.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();clear()}});
    window.addEventListener('resize',sync);
    if(window.ResizeObserver){const o=new ResizeObserver(sync);o.observe(input);if(input.parentElement)o.observe(input.parentElement)}
    sync();return sync;
  }
  const scan=()=>document.querySelectorAll('input[type=search],input[placeholder*="search" i],input[id*="search" i]').forEach(i=>{if(['text','search'].includes(i.type))add(i)});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',scan);else scan();
  window.addEventListener('load',()=>{scan();window.dispatchEvent(new Event('resize'))});
})();
