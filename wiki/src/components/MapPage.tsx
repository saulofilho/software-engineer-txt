import { useState } from 'react';
import { AREAS, tint } from '../lib/areas';
import AtlasMap from './AtlasMap';

export function MapPage() {
  const [area, setArea] = useState<string | null>(null);
  return (
    <main id="conteudo" className="map-page">
      <h1 className="sr-only">Mapa das notas</h1>
      <AtlasMap full areaId={area} />
      <div className="legend" role="group" aria-label="Destacar uma área">
        {AREAS.map((a) => (
          <button key={a.id} type="button" aria-pressed={area === a.id} style={{ '--tint': tint(a) } as React.CSSProperties}
            onClick={() => setArea(area === a.id ? null : a.id)}>
            <i aria-hidden />{a.name}
          </button>
        ))}
      </div>
    </main>
  );
}
