'use client';

import { useState } from 'react';
import type { Locale } from '../../lib/content';

const locations = [
  { city: { en: 'New York', es: 'Nueva York' }, role: { en: 'Workspace studio', es: 'Estudio de espacios de trabajo' },
    lat: 40.7411, lon: -73.9897 },
  { city: { en: 'Madrid', es: 'Madrid' }, role: { en: 'Meeting room showroom', es: 'Sala de exposición' },
    lat: 40.4195, lon: -3.6931 },
];

export function LocationsMap({ locale }: { locale: Locale }) {
  const [selected, setSelected] = useState(0);
  const { city, lat, lon } = locations[selected];
  const map = new URL('https://www.openstreetmap.org/export/embed.html');
  map.search = new URLSearchParams({
    bbox: [lon - .027, lat - .015, lon + .027, lat + .015].join(','),
    layer: 'mapnik',
    marker: `${lat},${lon}`,
  }).toString();
  const title = locale === 'es' ? `Mapa de ${city[locale]}` : `Map of ${city[locale]}`;
  return <section className="locations-map" aria-label={locale === 'es' ? 'Mapa de ubicaciones' : 'Location map'}>
    <div className="locations-list">
      {locations.map((location, index) => (
        <button type="button" key={location.city.en} aria-pressed={index === selected} onClick={() => setSelected(index)}>
          <strong>{location.city[locale]}</strong>
          <span>{location.role[locale]}</span>
        </button>
      ))}
      <a href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=14/${lat}/${lon}`}>
        {locale === 'es' ? 'Abrir en OpenStreetMap' : 'Open in OpenStreetMap'} ↗
      </a>
    </div>
    <iframe src={map.href} title={title} loading="lazy" />
  </section>;
}
