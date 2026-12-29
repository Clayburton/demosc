(()=>{
 const frame=document.getElementById('cki-dem-osc-p06');
 if(!frame||frame.dataset.connected)return;
 frame.dataset.connected='1';
 window.addEventListener('message',e=>{
  if(e.origin!=='https://clayburton.github.io'||e.source!==frame.contentWindow)return;
  if(e.data?.hook!=='event'||e.data?.name!=='free_synth_click')return;
  window.dataLayer=window.dataLayer||[];
  window.dataLayer.push({event:'free_synth_click'})
 })
})();
