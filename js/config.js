// Hora local da barbearia, onde quer que o visitante esteja
const horaRecife = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Recife' }));

// "09:00 – 12:30" → ['09:00', '12:30']; "Fechado" é ignorado
const turnosDoDia = ({ periods }) => periods.filter(p => /\d/.test(p)).map(p => p.split(/\s*[–-]\s*/));

// Data fechada (closed_dates): "25/12" vale todo ano; "31/12/2026" vale só naquele dia
function dataFechada(fechadas, dia) {
  const dm = `${String(dia.getDate()).padStart(2, '0')}/${String(dia.getMonth() + 1).padStart(2, '0')}`;
  return fechadas.find(({ date }) => date === dm || date === `${dm}/${dia.getFullYear()}`);
}

// Situação no momento, a partir dos horários do config.json (segunda a domingo) e das datas fechadas
function situacaoAgora(hours, agora, fechadas = []) {
  const t = agora.getHours() * 60 + agora.getMinutes();
  const min = h => { const [a, b] = h.split(':'); return a * 60 + Number(b); };
  const feriado = dataFechada(fechadas, agora);
  if (!feriado) {
    for (const [abre, fecha] of turnosDoDia(hours[(agora.getDay() + 6) % 7])) {
      if (t < min(abre)) return `Abre hoje às ${abre}`;
      if (t < min(fecha)) return `Aberto agora, até ${fecha}`;
    }
  }
  const inicio = feriado ? `Fechado hoje (${feriado.name}).` : 'Fechado agora.';
  for (let k = 1; k <= 30; k++) {
    const dia = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + k);
    const horario = hours[(dia.getDay() + 6) % 7];
    const [turno] = turnosDoDia(horario);
    if (!turno || dataFechada(fechadas, dia)) continue;
    const quando = k === 1 ? 'amanhã' : k < 7 ? horario.days.toLowerCase() : `dia ${dia.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}`;
    return `${inicio} Abre ${quando} às ${turno[0]}`;
  }
  return inicio;
}

async function loadConfig() {
  try {
    const res = await fetch('data/config.json');
    const { whatsapp, address, hours, closed_dates: fechadas = [] } = await res.json();

    // Atualiza todos os links de WhatsApp da página
    document.querySelectorAll('a[href*="wa.me"]').forEach(el => {
      el.href = `https://wa.me/${whatsapp.number}`;
    });

    // Atualiza o link e o número de exibição do WhatsApp
    const phoneLink = document.getElementById('contact-phone');
    if (phoneLink) {
      phoneLink.href = `https://wa.me/${whatsapp.number}`;
      const valueEl = phoneLink.querySelector('.contact-link-value');
      if (valueEl) valueEl.textContent = whatsapp.display;
    }

    // Atualiza o endereço na seção de contato
    const addressDisplay = document.getElementById('contact-address');
    if (addressDisplay) addressDisplay.textContent = address.display;

    // Atualiza os horários na seção de contato
    const hoursContainer = document.getElementById('contact-hours');
    if (hoursContainer) {
      const dayMap = { 0: 6, 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5 };
      const todayIndex = dayMap[horaRecife().getDay()];
      const header = `<div class="hours-header">
            <span class="hours-header-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.500 2"/></svg></span>
            <span class="hours-header-label">Horários</span>
          </div>`;
      hoursContainer.innerHTML = header + hours
        .map((h, i) => {
          const isToday = i === todayIndex;
          const periods = isToday && dataFechada(fechadas, horaRecife()) ? ['Fechado hoje'] : h.periods;
          const isClosed = periods.length === 1 && periods[0].toLowerCase().startsWith('fechado');
          const slots = periods
            .map(p => `<span class="hours-slot${isClosed ? ' hours-slot--closed' : ''}">${p}</span>`)
            .join('');
          return `<div class="hours-row${isToday ? ' hours-row--today' : ''}">
            <span class="hours-day">${h.days}</span>
            <div class="hours-slots">${slots}</div>
          </div>`;
        })
        .join('');
    }

    const statusEl = document.getElementById('hero-status');
    if (statusEl) {
      const atualizar = () => { statusEl.textContent = situacaoAgora(hours, horaRecife(), fechadas); };
      atualizar();
      setInterval(atualizar, 60000);
    }
  } catch (err) {
    console.error('Erro ao carregar config.json:', err);
  }
}

loadConfig();
