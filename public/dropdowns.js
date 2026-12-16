
(()=>{
 const main=document.querySelector('#menu'),picker=document.createElement('div');picker.id='selectDropdown';picker.className='popover';picker.hidden=true;picker.setAttribute('role','listbox');document.body.append(picker);
 let anchor=null,select=null,menuTrigger=null,search='',searchTime=0,pointerSelect=null,pointerAt=0;
 const options=panel=>[...panel.querySelectorAll('button:not(:disabled)')];
 const focusOption=(panel,i)=>{const list=options(panel);if(list.length)list[(i+list.length)%list.length].focus({preventScroll:true});document.activeElement?.scrollIntoView({block:'nearest'})};
 function place(panel,r,{sameWidth=false,end=false,maxHeight=innerHeight-16}={}){
  panel.style.maxHeight=Math.max(32,Math.min(maxHeight,innerHeight-16))+'px';
  panel.style.width=sameWidth?Math.min(innerWidth-16,Math.max(144,r.width))+'px':'max-content';
  panel.style.left='8px';panel.style.top='8px';
  const w=panel.offsetWidth,h=panel.offsetHeight,below=innerHeight-r.bottom-12,above=r.top-12,up=below<h&&above>below;
  const available=up?above:below;if(available>32&&h>available)panel.style.maxHeight=available+'px';
  const actual=panel.offsetHeight,x=end?r.right-w:r.left;
  panel.style.left=Math.max(8,Math.min(x,innerWidth-w-8))+'px';
  panel.style.top=Math.max(8,Math.min(up?r.top-4-actual:r.bottom+4,innerHeight-actual-8))+'px';
  panel.style.setProperty('--cartta-menu-origin',(up?'bottom':'top')+(end?' right':' left'));
 }
 function closeSelect(restore=false){if(!select)return;const old=select;select=null;picker.hidden=true;picker.replaceChildren();old.removeAttribute('data-dropdown-open');old.setAttribute('aria-expanded','false');if(restore&&old.isConnected)old.focus({preventScroll:true})}
 function closeMenu(restore=false){main.hidden=true;if(menuTrigger instanceof Element){menuTrigger.setAttribute('aria-expanded','false');if(restore&&menuTrigger.isConnected)menuTrigger.focus({preventScroll:true})}menuTrigger=null;anchor=null}
 const oldMenu=menu;
 menu=function(trigger,items){closeSelect();if(!main.hidden&&trigger===menuTrigger){closeMenu(true);return}closeMenu();oldMenu(trigger,items);menuTrigger=trigger;anchor=trigger;main.setAttribute('role','group');main.setAttribute('aria-label','Menu de ações');for(const b of main.querySelectorAll('[data-menu]')){if(/^(delete-permanent|row-trash:|account-remove|discard)/.test(b.dataset.menu))b.dataset.danger='true';b.type='button'}if(trigger instanceof Element){trigger.setAttribute('aria-haspopup','true');trigger.setAttribute('aria-expanded','true')}const r=trigger.getBoundingClientRect();place(main,{left:r.left,top:r.top,bottom:r.bottom,right:r.right??r.left,width:r.width??0},{end:r.left>innerWidth/2});};
 function openSelect(el){if(el.disabled||el.multiple||el.size>1)return;if(select===el){closeSelect(true);return}closeMenu();closeSelect();select=el;picker.replaceChildren();const label=el.getAttribute('aria-label')||el.labels?.[0]?.textContent.trim()||'Opções';picker.setAttribute('aria-label',label);el.setAttribute('data-dropdown-open','true');el.setAttribute('aria-expanded','true');el.setAttribute('aria-haspopup','listbox');el.setAttribute('aria-controls',picker.id);
  let current=null,group=null;for(const o of el.options){if(o.hidden||o.parentElement?.hidden)continue;const g=o.parentElement.tagName==='OPTGROUP'?o.parentElement:null;if(g&&g!==group){const heading=document.createElement('div');heading.className='select-group-label';heading.textContent=g.label;picker.append(heading)}group=g;
   const b=document.createElement('button');b.type='button';b.className='menu-item';b.setAttribute('role','option');b.setAttribute('aria-selected',String(o.selected));b.disabled=o.disabled||!!g?.disabled;const span=document.createElement('span');span.textContent=o.label;b.append(span);if(o.selected){b.insertAdjacentHTML('beforeend',icon('check'));current=b}
   b.onclick=()=>{if(!el.isConnected||el.disabled){closeSelect();return}const changed=el.selectedIndex!==o.index;el.selectedIndex=o.index;closeSelect(true);if(changed){el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}};picker.append(b)
  }
  picker.hidden=false;place(picker,el.getBoundingClientRect(),{sameWidth:true,maxHeight:320});(current&&!current.disabled?current:options(picker)[0])?.focus({preventScroll:true});
 }
 const eligible=el=>el instanceof HTMLSelectElement&&!el.multiple&&el.size<=1;
 document.addEventListener('pointerdown',e=>{if(eligible(e.target)&&!e.target.disabled&&e.button===0){e.preventDefault();e.stopImmediatePropagation();pointerSelect=e.target;pointerAt=Date.now();openSelect(e.target);return}if(select&&!picker.contains(e.target))closeSelect();if(!main.hidden&&!main.contains(e.target)&&!(menuTrigger instanceof Element&&menuTrigger.contains(e.target)))closeMenu()},true);
 document.addEventListener('click',e=>{if(eligible(e.target)){e.preventDefault();e.stopImmediatePropagation();if(pointerSelect===e.target&&Date.now()-pointerAt<750){pointerSelect=null;return}if(select!==e.target&&!e.target.disabled)openSelect(e.target);return}if(!main.hidden&&main.contains(e.target)&&e.target.closest('[data-menu]')){const old=menuTrigger;setTimeout(()=>{if(main.hidden&&old instanceof Element)old.setAttribute('aria-expanded','false')},0)}},true);
 document.addEventListener('keydown',e=>{const target=e.target;if(eligible(target)&&['ArrowDown','ArrowUp','Enter',' '].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();openSelect(target);return}
  const panel=select?picker:!main.hidden?main:null;if(!panel)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();select?closeSelect(true):closeMenu(true);return}if(e.key==='Tab'){select?closeSelect():closeMenu();return}
  const list=options(panel),i=list.indexOf(document.activeElement);if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();focusOption(panel,e.key==='Home'?0:e.key==='End'?list.length-1:e.key==='ArrowDown'?i+1:i<0?list.length-1:i-1);return}
  if(panel===picker&&e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.key!==' '){e.preventDefault();const now=Date.now();search=(now-searchTime>600?'':search)+e.key.toLowerCase();searchTime=now;list.find(b=>b.textContent.trim().toLowerCase().startsWith(search))?.focus()}
 },true);
 document.addEventListener('focusin',e=>{if(select&&!picker.contains(e.target)&&e.target!==select)closeSelect();},true);
 function reposition(){if(select){if(!select.isConnected||!select.getClientRects().length||select.disabled)closeSelect();else place(picker,select.getBoundingClientRect(),{sameWidth:true,maxHeight:320})}if(!main.hidden&&anchor instanceof Element){if(!anchor.isConnected||!anchor.getClientRects().length)closeMenu();else {const r=anchor.getBoundingClientRect();place(main,r,{end:r.left>innerWidth/2})}}}
 window.addEventListener('resize',reposition);document.addEventListener('scroll',e=>{if(e.target!==picker&&e.target!==main)reposition()},true);
 new MutationObserver(()=>{if(select&&(!select.isConnected||!select.getClientRects().length||select.disabled))closeSelect();if(main.hidden&&menuTrigger){if(menuTrigger instanceof Element)menuTrigger.setAttribute('aria-expanded','false');menuTrigger=null;anchor=null}}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','disabled']});
})();
