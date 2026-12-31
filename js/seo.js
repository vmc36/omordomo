// Dados estruturados para o Google, gerados dos mesmos arquivos que alimentam a página
async function loadSchema() {
  try {
    const [config, { booksy_url, services }, { reviews }] = await Promise.all(
      ['config', 'services', 'reviews'].map(f => fetch(`data/${f}.json`).then(r => r.json())));
    const dias = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const precos = services.map(s => s.price);
    const meta = s => document.querySelector(s).content;
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'HairSalon',
      name: 'O Mordomo Barbearia',
      description: meta('meta[name=description]'),
      url: document.querySelector('link[rel=canonical]').href,
      image: meta('meta[property="og:image"]'),
      telephone: `+${config.whatsapp.number}`,
      priceRange: `R$${Math.min(...precos)}–R$${Math.max(...precos)}`,
      currenciesAccepted: 'BRL',
      address: {
        '@type': 'PostalAddress',
        streetAddress: config.address.display.split(',').slice(0, 2).join(','),
        addressLocality: 'Jaboatão dos Guararapes',
        addressRegion: 'PE',
        addressCountry: 'BR',
      },
      hasMap: document.getElementById('contact-map').href,
      openingHoursSpecification: config.hours.flatMap((h, i) => turnosDoDia(h).map(([opens, closes]) => (
        { '@type': 'OpeningHoursSpecification', dayOfWeek: dias[i], opens, closes }))),
      // Feriados e datas fechadas dos próximos 12 meses
      specialOpeningHoursSpecification: Array.from({ length: 366 }, (_, k) => {
        const hoje = horaRecife();
        return new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + k);
      }).filter(dia => dataFechada(config.closed_dates || [], dia)).map(dia => {
        const iso = [dia.getFullYear(), dia.getMonth() + 1, dia.getDate()].map(n => String(n).padStart(2, '0')).join('-');
        return { '@type': 'OpeningHoursSpecification', validFrom: iso, validThrough: iso, opens: '00:00', closes: '00:00' };
      }),
      sameAs: ['https://www.instagram.com/omordomobarbearia', booksy_url],
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: reviews.reduce((soma, r) => soma + r.rating, 0) / reviews.length,
        bestRating: 5,
        reviewCount: reviews.length,
      },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Serviços de Barbearia',
        itemListElement: services.map(({ name, description, price }) => ({
          '@type': 'Offer', itemOffered: { '@type': 'Service', name, description }, price: price.toFixed(2), priceCurrency: 'BRL',
        })),
      },
    });
    document.head.appendChild(script);
  } catch (err) {
    console.error('Erro ao gerar dados estruturados:', err);
  }
}

loadSchema();
