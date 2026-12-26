const $=id=>document.getElementById(id), key='xiaoqi:v1'
let data=JSON.parse(localStorage.getItem(key)||'[]'),tab=false,current
function node(tag,cls='',value=''){let n=document.createElement(tag);n.className=cls;n.textContent=value;return n}
function save(){
 try{localStorage.setItem(key,JSON.stringify(data))}
 catch{alert('无法保存，请检查浏览器存储权限或剩余空间');data=JSON.parse(localStorage.getItem(key)||'[]');render();return false}
 render();return true
}
function check(item,fn){
 let c=node('input');c.type='checkbox';c.checked=item.done;c.setAttribute('aria-label',item.text);c.onchange=()=>{item.done=c.checked;fn();save()};return c
}
function render(){
 let now=new Date()
 $('today').textContent=now.toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'})
 for(let b of [false,true]){
 let t=$(b?'done':'todo');t.className=b===tab?'active':'';t.replaceChildren(b?'已完成':'待办',node('small','',data.filter(x=>x.done===b).length));t.onclick=()=>{tab=b;render()}
 }
 let list=$('list');list.replaceChildren()
 for(let x of data.filter(x=>x.done===tab).sort((a,b)=>a.at-b.at)){
 let a=node('article'),r=node('div'),btn=node('button','task',x.text),d=new Date(x.at),late=!tab&&d<now
 let date=d.toLocaleDateString('zh-CN',{year:d.getFullYear()===now.getFullYear()?undefined:'numeric',month:'long',day:'numeric'})
 let time=d.toTimeString().slice(0,5)
 btn.append(node('div','time'+(late?' late':''),(late?'已逾期 · ':'')+date+' '+time))
 btn.onclick=()=>edit(x)
 r.append(check(x,()=>x.steps.forEach(s=>s.done=x.done)),btn)
 if(x.steps.length)r.append(node('small','',x.steps.filter(s=>s.done).length+'/'+x.steps.length))
 let menu=node('button','','•••');menu.setAttribute('aria-label','编辑事项');menu.onclick=btn.onclick;r.append(menu);a.append(r)
 for(let s of x.steps){
 let l=node('label','sub'+(s.done?' checked':''));l.style.display='flex';l.style.alignItems='center';l.append(check(s,()=>x.done=x.steps.every(i=>i.done)),node('span','',s.text));a.append(l)
 }
 list.append(a)
 }
 if(!list.children.length){
 let e=node('div','empty');e.append(node('b','',tab?'还没有已完成的事项':data.length?'待办都完成啦':'还没有待办'))
 if(!tab){let b=node('button','',data.length?'＋ 新增 DDL':'＋ 添加第一条 DDL');b.onclick=()=>edit();e.append(b)}
 list.append(e)
 }
}
function step(s={text:'',done:false}){
 let row=node('div','row'),i=node('input'),b=node('button','','×')
 i.placeholder='子任务描述';i.maxLength=120;i.value=s.text;i.dataset.done=String(s.done)
 b.type='button';b.setAttribute('aria-label','移除子任务');b.onclick=()=>row.remove()
 i.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();step().focus()}}
 row.append(i,b);$('steps').append(row);return i
}
function edit(x){
 current=x;$('heading').textContent=x?'编辑 DDL':'新增 DDL';$('remove').hidden=!x
 $('desc').value=x?.text||'';let d=x?new Date(x.at):new Date();if(!x)d.setHours(23,59,0,0)
 $('dueAt').value=new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,16)
 $('steps').replaceChildren();x?.steps.forEach(step);$('editor').showModal()
}
$('add').onclick=()=>edit();$('more').onclick=()=>step().focus()
$('closeBtn').onclick=()=>$('editor').close()
$('remove').onclick=()=>{if(confirm('删除这条 DDL 和所有子任务？')){data=data.filter(i=>i!==current);if(save())$('editor').close()}}
$('form').onsubmit=e=>{
 e.preventDefault();let text=$('desc').value.trim();if(!text)return $('desc').focus()
 let steps=Array.from($('steps').querySelectorAll('input'),i=>({text:i.value.trim(),done:i.dataset.done==='true'})).filter(s=>s.text)
 let obj={text,steps,at:+new Date($('dueAt').value),done:steps.length?steps.every(s=>s.done):current?.done||false}
 if(current)Object.assign(current,obj);else data.push(obj)
 tab=obj.done;if(save())$('editor').close()
}
render();setInterval(render,60000)
window.onstorage=e=>{if(e.key===key){data=JSON.parse(e.newValue||'[]');$('editor').close();render()}}
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
