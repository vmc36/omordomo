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
        itemListElement: services.map(({ name, description, price, price_from }) => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name, ...(description && { description }) },
          ...(price_from
            ? { priceSpecification: { '@type': 'PriceSpecification', minPrice: price.toFixed(2), priceCurrency: 'BRL' } }
            : { price: price.toFixed(2), priceCurrency: 'BRL' }),
        })),
      },
    });
    document.head.appendChild(script);
  } catch (err) {
    console.error('Erro ao gerar dados estruturados:', err);
  }
}

loadSchema();
