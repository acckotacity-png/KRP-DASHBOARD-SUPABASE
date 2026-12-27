/* Search box ke andar X (saaf karo) button. Page ka layout nahi badalta. */
(function(){
  'use strict';
  const css=document.createElement('style');
  css.textContent='.krp-x{position:absolute;width:22px!important;height:22px!important;min-width:0!important;min-height:0!important;padding:0!important;margin:0!important;border:0;border-radius:50%;background:#dfe8ee;color:#40525f;font:700 15px/22px system-ui,sans-serif;text-align:center;cursor:pointer;z-index:5;box-shadow:none}.krp-x:hover{background:#c9d6de}.krp-x[hidden]{display:none!important}html.krp-dark-theme .krp-x{background:#33424f;color:#e4edf3}input.krp-has-x{padding-right:34px!important}input[type=search].krp-has-x::-webkit-search-cancel-button{display:none}';
  document.head.appendChild(css);
  function add(input){
    if(input.dataset.krpX||/clear/i.test(input.nextElementSibling?.className||''))return;   // jisme pehle se X hai use chhodo
    input.dataset.krpX='1';input.classList.add('krp-has-x');
    const x=document.createElement('button');
    x.type='button';x.className='krp-x';x.hidden=true;x.textContent='\u00d7';x.title='Search saaf karein';x.setAttribute('aria-label','Search saaf karein');
    input.after(x);
    function sync(){
      x.hidden=!input.value||!input.offsetParent;
      if(x.hidden)return;
      const p=input.offsetParent;
      if(p!==input.parentElement&&getComputedStyle(input.parentElement).position==='static')input.parentElement.style.position='relative';
      x.style.left=(input.offsetLeft+input.offsetWidth-28)+'px';
      x.style.top=(input.offsetTop+(input.offsetHeight-22)/2)+'px';
    }
    ['input','change','focus','blur'].forEach(e=>input.addEventListener(e,sync));
    window.addEventListener('resize',sync);
    x.addEventListener('mousedown',e=>e.preventDefault());
    x.addEventListener('click',()=>{input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));sync();input.focus()});
    sync();
  }
  const scan=()=>document.querySelectorAll('input[type=search],input[placeholder*="search" i],input[id*="search" i]').forEach(i=>{if(['text','search'].includes(i.type))add(i)});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',scan);else scan();
})();
