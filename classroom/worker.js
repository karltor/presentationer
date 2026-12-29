async function openClassroom(url){
 const tabs=await chrome.tabs.query({url:'https://classroom.google.com/*'});
 const rank=t=>t.url===url?2:t.url?.split('?')[0]===url.split('?')[0]?1:0;
 const tab=tabs.sort((a,b)=>rank(b)-rank(a)||(b.lastAccessed||0)-(a.lastAccessed||0))[0];
 if(!tab){await chrome.tabs.create({url});return}
 await chrome.tabs.update(tab.id,{active:true});
 await chrome.windows.update(tab.windowId,{focused:true})
}
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
 if(!sender.tab||new URL(msg.url).origin!=='https://classroom.google.com')return;
 openClassroom(msg.url).then(()=>reply(true),()=>reply(false));return true
});