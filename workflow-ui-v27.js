/* V27 — short actions as dialogs; long workflows remain pages. */
(()=>{
 const $=s=>document.querySelector(s);
 const setup=()=>{
  const add=$('#productform'),toggle=$('#toggleProduct');
  if(add&&toggle&&!add.dataset.popupReady){
   add.dataset.popupReady='true';
   const dialog=document.createElement('dialog');dialog.className='compact-workflow-dialog owner-product-dialog';dialog.setAttribute('aria-label','Add catalog product');
   const head=document.createElement('div');head.className='workflow-dialog-header';head.innerHTML='<strong>Add catalog product</strong><button type="button" aria-label="Close">✕</button>';
   add.parentNode.insertBefore(dialog,add);dialog.append(head,add);add.hidden=false;
   toggle.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';toggle.setAttribute('aria-label','Add product');toggle.title='Add catalog product';toggle.classList.add('compact-add-action');
   toggle.addEventListener('click',e=>{e.stopImmediatePropagation();dialog.showModal()},true);
   head.querySelector('button').onclick=()=>dialog.close();
   dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  }
  const profile=$('.profile-main'),form=$('#updateProfileForm');
  // The modern profile owns its single editor and keeps it outside the ID.
  const editor=profile?.querySelector('#profileEdit1025');
  const hasNativeEditor=!!form&&editor?.getAttribute('aria-controls')===form.id;
  if(profile&&form&&!hasNativeEditor&&!profile.dataset.editPopup){
   profile.dataset.editPopup='true';
   const dialog=document.createElement('dialog');dialog.className='compact-workflow-dialog profile-edit-dialog';dialog.setAttribute('aria-label','Edit profile');
   const head=document.createElement('div');head.className='workflow-dialog-header';head.innerHTML='<strong>Edit profile</strong><button type="button" aria-label="Close">✕</button>';
   const btn=document.createElement('button');btn.type='button';btn.className='btn outline small';btn.setAttribute('aria-label','Edit profile');btn.title='Edit profile';btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5 4 4M4 20l4.5-1 11-11a2.8 2.8 0 0 0-4-4l-11 11L4 20z"/></svg>';btn.classList.add('j572-inline-profile-edit');btn.onclick=()=>dialog.showModal();
   const hero=profile.querySelector('.profile-hero');if(hero)hero.append(btn);else profile.prepend(btn);
   profile.append(dialog);dialog.append(head,form);head.querySelector('button').onclick=()=>dialog.close();
   dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
   form.addEventListener('submit',()=>{setTimeout(()=>{if(dialog.open)dialog.close()},1000)});
  }
  const results=$('#staffCatalogResults');if(results&&!results.dataset.progressive){
   results.dataset.progressive='true';
   const tiles=[...results.querySelectorAll('.staff-product-tile')];
   if(tiles.length>72){
    for(const tile of tiles.slice(72))tile.hidden=true;
    const btn=document.createElement('button');btn.type='button';btn.className='btn outline catalog-show-more';btn.textContent='Show more products';
    results.after(btn);
    let shown=72;
    btn.onclick=()=>{for(const tile of tiles.slice(shown,shown+48))tile.hidden=false;shown+=48;if(shown>=tiles.length)btn.remove()};
   }
  }
 };
 let scheduled=false;
 new MutationObserver(()=>{if(scheduled)return;scheduled=true;setTimeout(()=>{scheduled=false;setup()},200)}).observe($('#app')||document.body,{childList:true,subtree:true});
 setup();
})();
