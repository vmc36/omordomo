// ── Menu mobile
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
const mobileClose = document.getElementById('mobileClose');

hamburger.addEventListener('click', () => {
  mobileMenu.classList.add('open');
  hamburger.setAttribute('aria-expanded', 'true');
});

mobileClose.addEventListener('click', () => {
  mobileMenu.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
});

function closeMobile() {
  mobileMenu.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
}

// ── Barra encolhe ao rolar
const navbar = document.getElementById('navbar');
const ajustarBarra = () => navbar.classList.toggle('compacta', window.scrollY > 60);
window.addEventListener('scroll', ajustarBarra, { passive: true });
ajustarBarra();

// ── Animações de entrada e contagem dos números
const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;

function contar(el) {
  const total = Number(el.dataset.conta);
  const inicio = performance.now();
  const passo = agora => {
    const t = Math.min(1, (agora - inicio) / 1400);
    el.textContent = Math.round(total * (1 - (1 - t) ** 3));
    if (t < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}

if (!semMovimento && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('anima');
  const observador = new IntersectionObserver(entradas => entradas.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    observador.unobserve(target);
    target.classList.add('visivel');
    target.querySelectorAll('[data-conta]').forEach(contar);
  }), { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('.reveal').forEach(el => observador.observe(el));
}

// ── Vídeos: só baixam e tocam quando aparecem na tela; o botão pausa
const semVideoAutomatico = semMovimento || navigator.connection?.saveData;
const videosNaTela = new IntersectionObserver(entradas => entradas.forEach(({ isIntersecting, target }) => {
  if (!isIntersecting) target.pause();
  else if (!semVideoAutomatico && !target.dataset.parado) target.play().catch(() => {});
}), { threshold: 0.3 });
document.querySelectorAll('.vd').forEach(quadro => {
  const video = quadro.querySelector('video');
  const marcar = () => quadro.classList.toggle('tocando', !video.paused);
  video.addEventListener('play', marcar);
  video.addEventListener('pause', marcar);
  videosNaTela.observe(video);
  quadro.querySelector('button').addEventListener('click', () => {
    if (video.paused) { delete video.dataset.parado; video.play(); } else { video.dataset.parado = 1; video.pause(); }
  });
});

// ── Ampliação das fotos da galeria
const foto = document.getElementById('foto');
const fotoImg = foto.querySelector('img');
const fotos = [...document.querySelectorAll('.gallery-item img')];
let atual = 0;

function mostrarFoto(i) {
  atual = (i + fotos.length) % fotos.length;
  fotoImg.src = fotos[atual].src;
  fotoImg.alt = fotos[atual].alt;
}

fotos.forEach((img, i) => img.closest('button').addEventListener('click', () => {
  mostrarFoto(i);
  foto.showModal();
}));
foto.querySelector('.foto-ant').addEventListener('click', () => mostrarFoto(atual - 1));
foto.querySelector('.foto-prox').addEventListener('click', () => mostrarFoto(atual + 1));
foto.querySelector('.foto-fechar').addEventListener('click', () => foto.close());
foto.addEventListener('click', e => { if (e.target === foto) foto.close(); });
foto.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') mostrarFoto(atual - 1);
  if (e.key === 'ArrowRight') mostrarFoto(atual + 1);
});
