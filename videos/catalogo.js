(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const search = el('busca'), topics = el('topics'), stars = el('stars'), order = el('order');
  const catalog = el('catalogo'), more = el('next'), favorites = el('saved');
  const normalize = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .replace(/kt\s*\/?\s*v\b/g,'ktv').replace(/[^a-z0-9]+/g,' ').trim();
  const alias = {
    fav:'fistula', fistulas:'fistula', hd:'hemodialise', dp:'peritoneal',
    tx:'transplante', transplantar:'transplante', transplantes:'transplante',
    drc:'renal', irc:'renal', renais:'renal', rins:'rim', caimbras:'caimbra',
    potassio:'potassio', agulhas:'agulha', beber:'agua', liquidos:'liquido',
    nutricionista:'nutri', nutricao:'nutri', comer:'alimentacao', dieta:'alimentacao',
    comida:'alimentacao', alimentos:'alimentacao', doador:'doacao', doar:'doacao',
    remedios:'medicamento', remedio:'medicamento', medicamentos:'medicamento',
    dores:'dor', ossos:'ossea', vacinas:'vacina', capilares:'capilar', puncoes:'puncao'
  };
  const ignore = new Set('o os as a e de eu meus minhas meus seu sua seus suas em do da das dos no na nos nas que um uma por para com ou meu minha eu posso pode podem como quanto quanta quantos quando qual quem quais porque saber tenho fazer sobre ter tem sou esta ao se durante depois antes no na um uma me muita muito mais apenas tenho sentir sinto consigo e por favor paciente pacientes'.split(' '));
  const terms = text => [...new Set(normalize(text).split(' ').filter(w=>w && !ignore.has(w)).map(w=>Object.hasOwn(alias,w)?alias[w]:w))];
  const groups = window.canalVideos;
  if (!groups) {
    el('resultado').textContent='Não foi possível carregar a biblioteca. Atualize a página.';
    more.hidden=true;
    return;
  }
  const videos = groups.flatMap((g,i) => g.videos.map(v=>({
    ...v, id:String(i), topic:g.tema, slug:g.slug,
    direct: terms(v.t), keys: terms(v.t+' '+(v.busca||'')), label:terms(g.tema),
    date:Number(v.d.split('/').reverse().join(''))
  })));
  const vocabulary = new Set(videos.flatMap(v=>v.keys.concat(v.label)));
  function close(a,b) {
    if(a.length<5 || Math.abs(a.length-b.length)>1) return false;
    let i=0;
    while(i<a.length && a[i]===b[i]) i++;
    if(a.length===b.length) return a.slice(i+1)===b.slice(i+1) ||
      (a[i]===b[i+1] && a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2));
    return a.length>b.length ? a.slice(i+1)===b.slice(i) : b.slice(i+1)===a.slice(i);
  }
  function correct(t) {
    if(vocabulary.has(t)) return t;
    return [...vocabulary].find(w=>close(t,w)) || t;
  }
  function score(v,words) {
    let points=0;
    for(const word of words) {
      if(v.direct.includes(word)) points+=10;
      else if(v.keys.includes(word)) points+=6;
      else if(word.length>=3 && v.keys.some(k=>k.startsWith(word))) points+=4;
      else if(v.label.includes(word) || (word==='dialise' && v.direct.includes('hemodialise'))) points++;
      else return 0;
    }
    return points;
  }
  const savedKey='cr.favoritos.v1', chips=[...document.querySelectorAll('[data-id]')];
  let saved=new Set(),results=[], count=0,timer;
  try {saved=new Set(JSON.parse(localStorage.getItem(savedKey)||'[]'));}catch{}
  function notify(text) {
    el('notice').textContent=text;
    clearTimeout(timer);
    timer=setTimeout(()=>el('notice').textContent='',3200);
  }
  async function copy(text) {
    try {await navigator.clipboard.writeText(text);notify('Link ou mensagem copiada.');}
    catch {window.prompt('Copie o texto abaixo',text);}
  }
  document.querySelectorAll('[data-copy]').forEach(btn=>btn.onclick=()=>copy(btn.dataset.copy));
  function store(){
    try {
      if(saved.size) localStorage.setItem(savedKey,JSON.stringify([...saved]));
      else localStorage.removeItem(savedKey);
    } catch {notify('Não foi possível salvar neste navegador.');}
    el('clearSaved').hidden=!saved.size;
  }
  el('clearSaved').hidden=!saved.size;
  el('clearSaved').onclick=()=>{
    if(window.confirm('Remover todos os favoritos deste navegador?')){saved.clear();store();render();}
  };
  // Capas de texto para os vídeos com quadros pretos ou quase pretos.
  const textCovers = new Map([
    ['Dg9EyYZBcrw','Início da diálise'],
    ['DbLE0dPgCyF','Minha história'],
    ['DfZShNhhhtH','Tempo de mudança'],
    ['Dd7rVXUgZBw','O valor da vida'],
    ['DfnveGcgEdy','Além dos rins'],
    ['DVcjfBBADcS','Um sim à doação']
  ]);
  function card(v) {
    const node=document.createElement('article');
    node.className='card';
    node.innerHTML='<a class="thumb" target="_blank" rel="noopener"><div class="poster"><img loading="lazy" decoding="async" alt=""><span aria-hidden="true" class="play"></span></div><div class="info"><small></small><h2></h2><strong class="watch">Ver no Instagram</strong></div></a><div class="meta"><small></small><div class="tools"><button>Copiar link</button><button></button></div></div>';
    node.querySelector('a').href=v.u;
    const img=node.querySelector('img');
    function showCover(){
      const title=document.createElement('em');
      title.textContent=textCovers.get(v.c)||v.topic;
      title.setAttribute('aria-hidden','true');
      img.parentElement.classList.add('alt-cover');
      img.replaceWith(title);
    }
    if(textCovers.has(v.c)) showCover();
    else {
      img.addEventListener('error',showCover,{once:true});
      img.src='assets/thumbs/'+v.c+'.jpg';
    }
    node.querySelector('small').textContent=v.topic;
    node.querySelector('h2').textContent=v.t;
    node.querySelector('.meta small').textContent=v.d+' · '+v.v.toLocaleString('pt-BR')+' visualizações';
    if(v.s) {
      const label=document.createElement('b');
      label.textContent='Destaque';
      node.querySelector('.poster').append(label);
    }
    const [btn,save]=node.querySelectorAll('button');
    btn.setAttribute('aria-label','Copiar link de '+v.t);
    btn.onclick=()=>copy(v.u);
    function update(){
      save.textContent=saved.has(v.c)?'Salvo':'Salvar';
      save.setAttribute('aria-pressed',saved.has(v.c));
      save.setAttribute('aria-label',save.textContent+' · '+v.t);
    }
    update();
    save.onclick=()=>{
      if(saved.has(v.c)) saved.delete(v.c);else saved.add(v.c);
      notify(saved.has(v.c)?'Salvo nos favoritos deste navegador.':'Removido dos favoritos.');
      store();update();
      if(favorites.checked){render();favorites.focus({preventScroll:true});}
    };
    return node;
  }
  function append(){
    const batch=results.slice(count,count+12).map(card);
    catalog.append(...batch);
    if(count && batch.length) batch[0].querySelector('a').focus();
    count+=batch.length;
    more.hidden=count>=results.length;
    el('resultado').textContent=results.length ? count+' de '+results.length+(results.length===1?' vídeo':' vídeos') :
      favorites.checked && !saved.size?'Nenhum favorito ainda. Use Salvar em um vídeo.':'Nenhum vídeo encontrado. Tente outra palavra ou limpe os filtros.';
  }
  function topicLink(){
    return location.origin+location.pathname+(topics.value?'?tema='+groups[Number(topics.value)].slug:'');
  }
  el('shareTopic').onclick=()=>copy(topicLink());
  function render(){
    const raw=terms(search.value).slice(0,14);
    const corrected=raw.map(correct);
    const words=corrected.filter(w=> w!=='renal' || corrected.length===1 || corrected.includes('doenca'));
    const literal=normalize(search.value).split(' ').filter(w=>w && !ignore.has(w));
    const matches=videos.filter(v=>(!topics.value || topics.value===v.id) && (!stars.checked || v.s) && (!favorites.checked || saved.has(v.c)));
    let ranked=matches.map(v=>({v,points:score(v,words)})).filter(x=>!words.length || x.points);
    const hasDirect=ranked.some(x=>x.points>=words.length*4);
    if(words.length && hasDirect) ranked=ranked.filter(x=>x.points>words.length);
    for(const x of ranked) {
      const title=normalize(x.v.t);
      if(normalize(search.value) && title.includes(normalize(search.value))) x.points+=10;
      if(literal.length && title.includes(literal.join(' '))) x.points+=15;
      if(literal.length && title.startsWith(literal[0]+' ')) x.points+=3;
      if(words.includes('agua') && x.v.c==='DOHNy4VDyaF') x.points+=6;
      if(words.includes('transplante') && x.v.id==='9' && title.startsWith('como funciona a fila') && words.length===1) x.points+=20;
      if(words.includes('hemodialise') && x.v.c==='DYOHyIog_Fs') x.points+=6;
      if(words.includes('fistula') && title.startsWith('cuidados com a fistula')) x.points+=6;
    }
    ranked.sort((a,b)=>(order.value==='views'?b.v.v-a.v.v:a.points!==b.points?b.points-a.points:b.v.date-a.v.date));
    results=ranked.map(x=>x.v);
    if(normalize(search.value) && !words.length) results=[];
    el('savedNote').hidden=!favorites.checked;
    chips.forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.id===topics.value));
    el('shareTopic').hidden=!topics.value;
    el('hint').textContent=raw.some((w,i)=>corrected[i]!==w)?'Busca aproximada por “'+words.join(' ')+'”.':'';
    count=0;catalog.replaceChildren();append();
  }
  function changeTopic(){
    history.replaceState(null,'',topicLink());
    render();
  }
  chips.forEach(btn=>btn.onclick=()=>{topics.value=btn.dataset.id;changeTopic();});
  topics.onchange=changeTopic;
  stars.onchange=favorites.onchange=order.onchange=render;
  search.oninput=render;
  el('reset').onclick=()=>{
    search.value=topics.value='';
    stars.checked=favorites.checked=false;
    order.value='date';changeTopic();search.focus();
  };
  more.onclick=append;
  const url=new URL(location.href);
  const topic=groups.findIndex(g=>g.slug===url.searchParams.get('tema'));
  if(topic>=0) topics.value=String(topic);
  search.value=(url.hash.startsWith('#buscar=')?new URLSearchParams(url.hash.slice(1)).get('buscar'):'')||'';
  if(location.hash.startsWith('#buscar=')) history.replaceState(null,'',topicLink());
  render();
})();
