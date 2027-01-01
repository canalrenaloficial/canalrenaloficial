(() => {
  const el = id => document.getElementById(id);
  const search = el('busca'), topics = el('topics'), stars = el('stars'), order = el('order');
  const catalog = el('catalogo'), more = el('next');
  const normalize = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ').trim();
  const videos = JSON.parse(el('data').textContent).flatMap((group,i) =>
    group.videos.map(v => ({
      ...v, id:String(i), topic:group.tema,
      key:normalize([v.t,v.busca,group.tema].join(' ')),
      date:Number(v.d.split('/').reverse().join(''))
    })));
  const chips = [...document.querySelectorAll('[data-id]')];
  let results, count, timer;
  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      el('notice').textContent = 'Copiado!';
      clearTimeout(timer);
      timer = setTimeout(() => el('notice').textContent = '', 2500);
    } catch { window.prompt('Copie o texto abaixo',text); }
  }
  document.querySelectorAll('[data-copy]').forEach(btn => btn.onclick = () => copy(btn.dataset.copy));
  function card(v) {
    const node = document.createElement('article');
    node.className = 'card';
    node.innerHTML = '<a class="thumb" target="_blank" rel="noopener"><div class="poster"><img loading="lazy" decoding="async" alt=""><span aria-hidden="true">▶</span></div><div class="info"><small></small><h2></h2><strong class="watch">Assistir no Instagram ↗</strong></div></a><div class="meta"><small></small><button>Copiar link</button></div>';
    node.querySelector('a').href = v.u;
    node.querySelector('img').src = 'assets/thumbs/'+v.c+'.jpg';
    node.querySelector('small').textContent = v.topic;
    node.querySelector('h2').textContent = v.t;
    node.querySelector('.meta small').textContent = v.d+' · '+v.v.toLocaleString('pt-BR')+' visualizações';
    if (v.s) {
      const label = document.createElement('b');
      label.textContent = 'Destaque';
      node.querySelector('.poster').append(label);
    }
    const btn = node.querySelector('button');
    btn.setAttribute('aria-label','Copiar link de '+v.t);
    btn.onclick = () => copy(v.u);
    return node;
  }
  function append() {
    const batch = results.slice(count,count+12).map(card);
    catalog.append(...batch);
    if (count && batch.length) batch[0].querySelector('a').focus({preventScroll:true});
    count += batch.length;
    more.hidden = count >= results.length;
    el('resultado').textContent = results.length ? count+' de '+results.length+(results.length===1?' vídeo':' vídeos') : 'Nenhum vídeo encontrado. Tente outra palavra ou limpe os filtros.';
  }
  function render() {
    const terms = normalize(search.value).split(' ');
    results = videos.filter(v => (!topics.value || topics.value === v.id) &&
      (!stars.checked || v.s) && terms.every(term => v.key.includes(term)))
      .sort((a,b) => order.value === 'views' ? b.v-a.v : b.date-a.date);
    chips.forEach(btn => btn.setAttribute('aria-pressed',btn.dataset.id === topics.value));
    count = 0;
    catalog.replaceChildren();
    append();
  }
  chips.forEach(btn => btn.onclick = () => { topics.value = btn.dataset.id; render(); });
  search.oninput = topics.onchange = stars.onchange = order.onchange = render;
  el('reset').onclick = () => {
    search.value = topics.value = '';
    stars.checked = false;
    order.value = 'date';
    render();
    search.focus();
  };
  more.onclick = append;
  if (new URLSearchParams(location.search).get('tema') === 'doacao') topics.value = '10';
  render();
})();
