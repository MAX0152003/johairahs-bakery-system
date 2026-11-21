/* V18: keep free public search within the app, never impersonate Google search results. */
document.addEventListener('click',event=>{
 const button=event.target.closest('#googleWebSearch');
 if(!button)return;
 event.preventDefault();event.stopImmediatePropagation();
 const search=document.querySelector('#lookupSubmit');
 if(search){search.click();button.setAttribute('title','Searches free public product references inside the app; Google web results require an external page');}
},true);
const observer=new MutationObserver(()=>{
 const b=document.querySelector('#googleWebSearch');
 if(b&&b.dataset.v18!=='1'){b.dataset.v18='1';b.textContent='More public results';b.title='Search free public product references without leaving the app';}
});
observer.observe(document.documentElement,{childList:true,subtree:true});
