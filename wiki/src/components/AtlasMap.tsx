import { useEffect, useMemo, useRef, useState } from 'react';
import { select, zoom, zoomIdentity, type ZoomBehavior } from 'd3';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { tint } from '../lib/areas';
import { atlasMap, type MapNode } from '../lib/layout';
import { noteUrl } from '../lib/markdown';

interface Props {
  /** Página do mapa: arrastar, aproximar e nomes das notas. */
  full?: boolean;
  areaId?: string | null;
}

export default function AtlasMap({ full = false, areaId = null }: Props) {
  const map = useMemo(atlasMap, []);
  const svgRef = useRef<SVGSVGElement>(null);
  const zoomRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const [view, setView] = useState({ x: 0, y: 0, k: 1 });
  const [unit, setUnit] = useState(1); // unidades do desenho por pixel de tela
  const [hover, setHover] = useState<MapNode | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const observer = new ResizeObserver(() => {
      const { width, height } = svg.getBoundingClientRect();
      if (width && height) setUnit(Math.max(map.width / width, map.height / height));
    });
    observer.observe(svg);
    return () => observer.disconnect();
  }, [map]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!full || !svg) return;
    const behavior = zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.8, 8])
      .extent([[0, 0], [map.width, map.height]])
      .translateExtent([[-200, -200], [map.width + 200, map.height + 200]])
      .on('zoom', (e) => setView({ x: e.transform.x, y: e.transform.y, k: e.transform.k }));
    zoomRef.current = behavior;
    select(svg).call(behavior);
    // Em tela estreita o mapa inteiro fica ilegível: começa mais perto, centrado.
    if (svg.clientWidth < 640) select(svg).call(behavior.scaleTo, 1.9);
    return () => {
      select(svg).on('.zoom', null);
    };
  }, [full, map]);

  // Escolher uma área na legenda leva o mapa até ela.
  useEffect(() => {
    const svg = svgRef.current;
    const behavior = zoomRef.current;
    if (!full || !svg || !behavior || !areaId) return;
    const own = map.nodes.filter((n) => n.area.id === areaId);
    const mean = (pick: (n: MapNode) => number) => own.reduce((sum, n) => sum + pick(n), 0) / own.length;
    const k = svg.clientWidth < 640 ? 4 : 2.6;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    select(svg).transition().duration(still ? 0 : 500).call(
      behavior.transform,
      zoomIdentity.translate(map.width / 2, map.height / 2).scale(k).translate(-mean((n) => n.x), -mean((n) => n.y))
    );
  }, [full, areaId, map]);

  const near = useMemo(() => {
    if (!hover) return null;
    const ids = new Set([hover.note.id]);
    for (const { a, b } of map.edges) {
      if (a === hover) ids.add(b.note.id);
      if (b === hover) ids.add(a.note.id);
    }
    return ids;
  }, [hover, map]);

  const px = unit / view.k;
  const showRegions = (map.width / unit) * view.k > 520;
  const lit = (n: MapNode) => (near ? near.has(n.note.id) : !areaId || n.area.id === areaId);
  const wanted = (n: MapNode) =>
    near ? near.has(n.note.id) : full && (areaId ? areaId === n.area.id && view.k > 1.2 : view.k > 2.2);

  // Só entram os nomes que cabem: a nota apontada primeiro, depois as mais ligadas.
  const named = useMemo(() => {
    const taken: { x: number; y: number; w: number; h: number }[] = [];
    if (!near)
      for (const r of map.regions) taken.push({ x: r.x, y: r.y - 4 * px, w: r.area.name.length * 7.5 * px, h: 18 * px });
    return map.nodes
      .filter(wanted)
      .sort((a, b) => Number(b === hover) - Number(a === hover) || b.r - a.r)
      .filter((n) => {
        const box = { x: n.x, y: n.y - n.r - 10 * px, w: (n.note.short.length * 6.6 + 8) * px, h: 16 * px };
        if (taken.some((t) => Math.abs(t.x - box.x) * 2 < t.w + box.w && Math.abs(t.y - box.y) * 2 < t.h + box.h)) return false;
        taken.push(box);
        return true;
      });
  }, [map, near, hover, areaId, full, px, view.k > 2.2, view.k > 1.2]);

  const scale = (by: number) => {
    if (svgRef.current && zoomRef.current) select(svgRef.current).transition().duration(200).call(zoomRef.current.scaleBy, by);
  };
  const reset = () => {
    if (svgRef.current && zoomRef.current) select(svgRef.current).transition().duration(200).call(zoomRef.current.transform, zoomIdentity);
  };

  return (
    <div className={full ? 'map map--full' : 'map'}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${map.width} ${map.height}`}
        role="img"
        aria-label={`Mapa com ${map.nodes.length} notas e ${map.edges.length} conexões. O índice traz as mesmas notas em lista.`}
        onPointerLeave={() => setHover(null)}
      >
        <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
          {map.regions.map((r) => (
            <g key={r.area.id} fill={r.color} stroke={r.color} opacity={!areaId || areaId === r.area.id ? 1 : 0.25}>
              {r.contours.map((d, i) => (
                <path key={i} d={d} fillOpacity={0.022} strokeOpacity={0.13 + i * 0.035} strokeWidth={px} />
              ))}
            </g>
          ))}
          <g className="map-edges">
            {map.edges.map(({ a, b }, i) => {
              const on = near ? a === hover || b === hover : areaId ? a.area.id === areaId || b.area.id === areaId : false;
              return (
                <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={px * (on ? 1.2 : 0.8)}
                  stroke={on ? tint((hover ?? a).area) : 'currentColor'} strokeOpacity={on ? 0.6 : near || areaId ? 0.03 : 0.1} />
              );
            })}
          </g>
          {map.nodes.map((n) => (
            <a key={n.note.id} href={noteUrl(n.note)} tabIndex={-1} aria-hidden="true" onPointerEnter={() => setHover(n)}>
              <circle cx={n.x} cy={n.y} r={Math.max(n.r + 5, 9 * px)} fill="transparent" />
              <circle cx={n.x} cy={n.y} r={n.r} fill={tint(n.area)} opacity={lit(n) ? 1 : 0.18} />
            </a>
          ))}
          <g className="map-labels">
            {showRegions && !near && map.regions.map((r) => (
              <text key={r.area.id} className="map-region" x={r.x} y={r.y} fontSize={12.5 * px} strokeWidth={4 * px}
                fill={r.color} opacity={!areaId || areaId === r.area.id ? 1 : 0.3}>
                {r.area.name}
              </text>
            ))}
            {named.map((n) => (
              <text key={n.note.id} x={n.x} y={n.y - n.r - 6 * px} fontSize={(n === hover ? 14 : 11.5) * px} strokeWidth={4 * px}
                className={n === hover ? 'is-hover' : undefined}>
                {n.note.short}
              </text>
            ))}
          </g>
        </g>
      </svg>
      {full && (
        <div className="map-zoom" role="group" aria-label="Zoom">
          <button type="button" onClick={() => scale(1.6)} aria-label="Aproximar"><Plus /></button>
          <button type="button" onClick={() => scale(1 / 1.6)} aria-label="Afastar"><Minus /></button>
          <button type="button" onClick={reset} aria-label="Ver o mapa inteiro"><RotateCcw /></button>
        </div>
      )}
    </div>
  );
}
