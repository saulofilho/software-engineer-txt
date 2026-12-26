import {
  contourDensity,
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
  geoPath,
  packSiblings,
  type SimulationNodeDatum,
} from 'd3';
import type { Note } from '../types';
import { AREAS, areaOf, tint, type Area } from './areas';
import { notes } from './notes';

export interface MapNode extends SimulationNodeDatum {
  note: Note;
  area: Area;
  r: number;
  x: number;
  y: number;
}

export interface AtlasMap {
  width: number;
  height: number;
  nodes: MapNode[];
  edges: { a: MapNode; b: MapNode }[];
  regions: { area: Area; x: number; y: number; color: string; contours: string[] }[];
}

const PAD = 90;
let memo: AtlasMap | null = null;

/**
 * Cada área ocupa um território; as notas se acomodam nele e os links puxam de leve.
 * O cálculo não usa sorteio: o mapa sai igual em toda visita.
 */
export function atlasMap(): AtlasMap {
  if (memo) return memo;
  const degree = new Map<string, number>();
  for (const n of notes) for (const id of n.links) for (const k of [n.id, id]) degree.set(k, (degree.get(k) ?? 0) + 1);

  const present = AREAS.map((area) => ({ area, count: notes.filter((n) => areaOf(n) === area).length }))
    .filter((a) => a.count)
    .sort((a, b) => b.count - a.count);
  const packed = packSiblings(present.map((p) => ({ ...p, r: 26 * Math.sqrt(p.count) + 26 })));
  const center = new Map(packed.map((c) => [c.area.id, { x: c.x * 1.22, y: c.y * 0.92 }]));

  const nodes: MapNode[] = notes.map((note, i) => {
    const area = areaOf(note);
    const c = center.get(area.id) ?? { x: 0, y: 0 };
    const angle = i * 2.399963;
    return { note, area, r: 3 + Math.sqrt(degree.get(note.id) ?? 0) * 1.15, x: c.x + Math.cos(angle) * 30, y: c.y + Math.sin(angle) * 30 };
  });
  const at = new Map(nodes.map((n) => [n.note.id, n]));
  const edges = new Map<string, { a: MapNode; b: MapNode }>();
  for (const n of nodes)
    for (const id of n.note.links) {
      const other = at.get(id);
      if (other) edges.set([n.note.id, id].sort().join('|'), { a: n, b: other });
    }

  forceSimulation(nodes)
    .force('x', forceX<MapNode>((n) => center.get(n.area.id)?.x ?? 0).strength(0.16))
    .force('y', forceY<MapNode>((n) => center.get(n.area.id)?.y ?? 0).strength(0.16))
    .force('charge', forceManyBody().strength(-26).distanceMax(140))
    .force('collide', forceCollide<MapNode>((n) => n.r + 7))
    .force('link', forceLink([...edges.values()].map(({ a, b }) => ({ source: a, target: b }))).distance(60).strength(0.015))
    .stop()
    .tick(260);

  const minX = Math.min(...nodes.map((n) => n.x)) - PAD;
  const minY = Math.min(...nodes.map((n) => n.y)) - PAD;
  for (const n of nodes) {
    n.x -= minX;
    n.y -= minY;
  }
  const width = Math.max(...nodes.map((n) => n.x)) + PAD;
  const height = Math.max(...nodes.map((n) => n.y)) + PAD;

  const path = geoPath();
  const regions = present.map(({ area }) => {
    const own = nodes.filter((n) => n.area === area);
    const contours = contourDensity<MapNode>()
      .x((n) => n.x)
      .y((n) => n.y)
      .size([width, height])
      .bandwidth(24)
      .thresholds(own.length > 12 ? 6 : 4)(own);
    return {
      area,
      color: tint(area),
      x: own.reduce((s, n) => s + n.x, 0) / own.length,
      y: Math.min(...own.map((n) => n.y)) - 24,
      contours: contours.map((c) => path(c) ?? ''),
    };
  });

  memo = { width, height, nodes, edges: [...edges.values()], regions };
  return memo;
}
