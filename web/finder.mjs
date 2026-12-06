import {directoryRows,evidence,findMeetings} from './model.mjs';
const $=id=>document.getElementById(id);
const make=(tag,text,cls)=>{
  const node=document.createElement(tag);
  if(text!==undefined)node.textContent=text;
  if(cls)node.className=cls;
  return node;
};
const link=(title,url)=>{
  const node=make('a',title);node.href=url;return node;
};
const fmt=n=>n.toLocaleString('en-CA');
const json=async file=>{
  const r=await fetch('../'+file+'.json');
  if(!r.ok)throw Error(file);
  return r.json();
};
try {
  const [directory,receipts]=await Promise.all([json('meetings'),json('receipts')]);
  const rows=directoryRows(directory,receipts.cases);
  const names=directory.committees;
  const latest=code=>Object.values(names[code]).at(-1);
  for(const y of new Set(rows.map(r=>r.day.slice(0,4))))$('year').add(new Option(y,y));
  for(const code of Object.keys(names))$('committee').add(new Option(code+' · '+latest(code),code));
  let shown=0,matches=[];
  function more(){
    const end=Math.min(shown+25,matches.length);
    for(const r of matches.slice(shown,end)){
      const item=make('article',undefined,'hit');
      item.append(make('p',r.day+' · '+r.name+' ('+r.code+') · Session '+r.session+' · Meeting '+r.number,'meta'));
      const heading=make('h2');
      heading.append(link(r.topics.join(' · '),evidence(r)));
      item.append(heading);
      for(const c of r.answers)item.append(link('Reviewed here · '+c.title,'../exchanges/'+c.id+'/'));
      $('list').append(item);
    }
    shown=end;
    $('more').hidden=shown===matches.length;
    $('more').textContent='Show '+Math.min(25,matches.length-shown)+' more · '+fmt(shown)+' shown';
  }
  function draw(save='replace'){
    const code=$('committee').value;
    const result=findMeetings(rows,$('q').value,$('year').value,code,$('reviewed').checked,$('broad').checked);
    matches=result.matches;
    const query=new URLSearchParams();
    for(const key of ['q','year','committee'])if($(key).value)query.set(key,$(key).value);
    for(const key of ['reviewed','broad'])if($(key).checked)query.set(key,'1');
    const href=location.pathname+(query.size?'?'+query:'');
    if(save)history[save+'State'](null,'',href);
    $('share').href=href;
    $('count').textContent=matches.length?fmt(matches.length)+' matching '+(matches.length===1?'meeting':'meetings')+
      (code?' · '+code:'')+' · Choose a subject to read the transcript.':
      'No matching meeting. Try matching words separately, another year or all committees.';
    const ranked=[...result.counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
    $('bars').replaceChildren();
    for(const [key,count] of ranked){
      const b=make('button');b.type='button';
      b.setAttribute('aria-pressed',String(code===key));
      b.append(make('span',latest(key)),make('b',fmt(count)));
      b.style.setProperty('--width',(100*count/ranked[0][1])+'%');
      b.onclick=()=>{
        $('committee').value=code===key?'':key;draw('push');
        $('count').focus({preventScroll:true});$('count').scrollIntoView({block:'start'});
      };
      $('bars').append(b);
    }
    $('ranking').hidden=!ranked.length;
    $('list').replaceChildren();shown=0;more();
  }
  function restore(){
    const params=new URLSearchParams(location.search);
    $('q').value=params.get('q')||'';
    for(const key of ['year','committee']){
      $(key).value=params.get(key)||'';
      if($(key).selectedIndex<0)$(key).value='';
    }
    for(const key of ['reviewed','broad'])$(key).checked=params.get(key)==='1';
    draw(false);
  }
  $('count').tabIndex=-1;
  $('more').onclick=()=>{
    const prior=shown;more();
    $('list').children[prior]?.querySelector('a').focus();
  };
  $('filters').onsubmit=e=>e.preventDefault();
  $('q').oninput=()=>draw();
  for(const id of ['year','committee','reviewed','broad'])$(id).onchange=()=>draw('push');
  $('clear').onclick=()=>{$('filters').reset();draw('push');$('q').focus()};
  addEventListener('popstate',restore);
  restore();$('filters').hidden=false;
} catch {
  $('count').textContent='The saved index could not load. Try again or open the official meeting lists below.';
}
