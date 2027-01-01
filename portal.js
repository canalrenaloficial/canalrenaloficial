const menu = document.querySelector('#menu');
const links = document.querySelector('#links');
function toggleMenu(open) {
  links.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.onclick = () => toggleMenu(!links.classList.contains('open'));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && links.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
document.getElementById('ano-copyright').textContent = new Date().getFullYear();
function fallback(img) {
  if (img.closest('.poster')) img.replaceWith('Canal Renal');
}
document.addEventListener('error', e => {
  if (e.target instanceof HTMLImageElement) fallback(e.target);
}, true);
document.querySelectorAll('.poster img').forEach(img => {
  if (img.complete && !img.naturalWidth) fallback(img);
});
const zoom = document.querySelector('#zoom');
if (zoom) {
  const items = [...document.querySelectorAll('.item')];
  const model = document.querySelector('#model');
  const size = document.querySelector('#size');
  let current;
  function filter() {
    items.forEach(item => {
      const kind = Number(item.dataset.kind);
      item.hidden = kind < 4 && (
        (model.value && kind % 2 !== model.selectedIndex - 1) ||
        (size.value && (size.value === 'Infantil') !== (kind >= 2))
      );
    });
  }
  model.onchange = size.onchange = filter;
  filter();
  function show(item) {
    current = item;
    const image = zoom.querySelector('img');
    image.src = item.querySelector('img').src;
    image.alt = item.childNodes[1].textContent;
    zoom.querySelector('p').textContent = item.innerText;
  }
  function step(by) {
    const visible = items.filter(item => !item.hidden);
    show(visible[(visible.indexOf(current) + by + visible.length) % visible.length]);
  }
  items.forEach(item => item.onclick = () => { show(item); zoom.showModal(); });
  const [close, prev, next] = zoom.querySelectorAll('button');
  close.onclick = () => zoom.close();
  prev.onclick = () => step(-1);
  next.onclick = () => step(1);
  zoom.onkeydown = e => {
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  };
}
const quick = document.getElementById('quickSearch');
if (quick) quick.onsubmit = e => {
  e.preventDefault();
  const q = document.getElementById('question').value.trim();
  location.assign('/videos/' + (q ? '#buscar=' + encodeURIComponent(q) : ''));
};
const share = document.getElementById('shareGuide');
if (share) share.onclick = async () => {
  const url = document.querySelector('link[rel="canonical"]').href;
  try {
    if (navigator.share) await navigator.share({title:document.title,url});
    else {
      await navigator.clipboard.writeText(url);
      document.getElementById('shared').textContent = 'Link copiado.';
    }
  } catch (err) {
    if (err.name !== 'AbortError') window.prompt('Copie este link',url);
  }
};
