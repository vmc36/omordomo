async function loadServices() {
  const grid = document.querySelector('.services-grid');
  const lista = document.querySelector('.services-extra');
  if (!grid || !lista) return;

  try {
    const res = await fetch('data/services.json');
    const { booksy_url, services } = await res.json();

    const preco = ({ price, price_from }) =>
      `<data class="service-price" value="${price}">${price_from ? '<small>a partir de</small> ' : ''}R$ ${price}</data>`;
    const agendar = ({ name }) => `<a href="${booksy_url}" target="_blank" rel="noopener noreferrer"
           class="service-arrow" aria-label="Agendar ${name} no Booksy">Agendar <i aria-hidden="true">→</i></a>`;

    // Com foto: destaque. Sem foto: lista de outros serviços.
    grid.innerHTML = services.filter(s => s.image).map(s => `
      <li class="service-card">
        <div class="service-img" aria-hidden="true"><img src="${s.image}" alt="" width="800" height="450" loading="lazy" /></div>
        <h3 class="service-name">${s.name}</h3>
        <p class="service-desc">${s.description} <span class="service-time">${s.duration}</span></p>
        ${preco(s)}
        ${agendar(s)}
      </li>
    `).join('');

    lista.innerHTML = services.filter(s => !s.image).map(s => `
      <li class="extra">
        <h4 class="extra-name">${s.name}</h4>
        ${preco(s)}
        <p class="extra-desc">${s.description ? `${s.description} ` : ''}<span class="service-time">${s.duration}</span></p>
        ${agendar(s)}
      </li>
    `).join('');
  } catch (err) {
    console.error('Erro ao carregar serviços:', err);
  }
}

loadServices();
