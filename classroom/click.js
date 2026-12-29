document.addEventListener('click',e=>{
 const a=e.target.closest('a#classroom');
 if(!e.isTrusted||!a||a.origin!=='https://classroom.google.com'||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey||e.button)return;
 e.preventDefault();
 chrome.runtime.sendMessage({url:a.href}).then(ok=>{if(!ok)window.open(a.href,'_blank','noopener')})
},true);