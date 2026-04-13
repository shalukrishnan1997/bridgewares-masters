import type { COBEOptions } from 'cobe';

/** Teal-forward palette; markers highlight India, UK, and key export corridors */
export const bridgewaresGlobeConfig: COBEOptions = {
  width: 800,
  height: 800,
  devicePixelRatio: 2,
  phi: 0,
  theta: 0.3,
  dark: 0,
  diffuse: 0.4,
  mapSamples: 16000,
  mapBrightness: 1.15,
  baseColor: [0.92, 0.95, 0.94],
  markerColor: [13 / 255, 148 / 255, 136 / 255],
  glowColor: [0.85, 0.93, 0.91],
  markers: [
    { location: [20.5937, 78.9629], size: 0.12 },
    { location: [51.5074, -0.1278], size: 0.08 },
    { location: [19.076, 72.8777], size: 0.06 },
    { location: [13.0827, 80.2707], size: 0.05 },
    { location: [1.3521, 103.8198], size: 0.05 },
    { location: [25.2048, 55.2708], size: 0.05 },
    { location: [48.8566, 2.3522], size: 0.05 },
    { location: [40.7128, -74.006], size: 0.06 },
    { location: [-33.8688, 151.2093], size: 0.05 },
    { location: [35.6762, 139.6503], size: 0.06 },
    { location: [-23.5505, -46.6333], size: 0.05 },
    { location: [19.4326, -99.1332], size: 0.05 },
  ],
};
