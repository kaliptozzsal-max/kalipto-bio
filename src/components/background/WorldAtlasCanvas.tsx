"use client";

import { useEffect, useRef } from "react";

type LatLon = readonly [number, number];

type CityNode = {
  name: string;
  lat: number;
  lon: number;
  primary?: boolean;
};

/**
 * Geographic continent outlines in [latitude, longitude] degrees for 3D
 * orthographic projection.
 */
const CONTINENTS: readonly (readonly LatLon[])[] = [
  // North America
  [
    [70, -162], [71, -142], [69, -120], [66, -100], [62, -84], [58, -74],
    [52, -56], [46, -61], [43, -68], [40, -73], [35, -75], [30, -81],
    [25, -80], [29, -85], [29, -91], [26, -97], [20, -96], [21, -87],
    [16, -86], [11, -83], [8, -78], [14, -90], [18, -103], [24, -108],
    [31, -114], [24, -110], [32, -117], [38, -123], [46, -124], [52, -129],
    [58, -137], [61, -149], [60, -162], [65, -166],
  ],
  // Greenland
  [
    [82, -32], [78, -18], [70, -22], [61, -43], [67, -53], [76, -68], [81, -50],
  ],
  // South America
  [
    [11, -74], [10, -64], [6, -54], [1, -49], [-5, -35], [-13, -38],
    [-22, -41], [-28, -48], [-35, -54], [-42, -64], [-52, -68], [-55, -69],
    [-53, -74], [-43, -74], [-33, -72], [-20, -70], [-12, -77], [-5, -81], [4, -77],
  ],
  // Europe
  [
    [36, -9], [43, -9], [44, -2], [48, -4], [51, 2], [54, 8], [58, 6],
    [63, 9], [69, 18], [71, 28], [67, 40], [62, 54], [54, 52], [47, 40],
    [43, 32], [41, 29], [38, 24], [40, 19], [44, 13], [40, 16], [38, 12],
    [43, 8], [41, 2], [37, -2],
  ],
  // UK & Ireland
  [
    [50, -5], [54, -3], [58, -5], [57, -2], [52, 1], [51, -2],
  ],
  // Africa
  [
    [35, -6], [37, 10], [32, 15], [31, 32], [24, 36], [15, 41], [12, 44],
    [11, 51], [3, 46], [-5, 39], [-14, 41], [-24, 35], [-34, 26], [-34, 18],
    [-24, 14], [-14, 12], [-5, 11], [4, 9], [5, -3], [7, -12], [14, -17],
    [22, -16], [30, -10],
  ],
  // Madagascar
  [
    [-12, 49], [-18, 50], [-25, 47], [-24, 44], [-16, 45],
  ],
  // Asia & Southeast Asia
  [
    [41, 28], [46, 36], [52, 48], [60, 60], [70, 66], [74, 88], [76, 110],
    [72, 138], [68, 170], [62, 174], [58, 160], [52, 141], [43, 134], [38, 128],
    [35, 121], [26, 120], [21, 110], [16, 108], [10, 107], [9, 105], [13, 101],
    [4, 103], [2, 104], [8, 98], [16, 97], [22, 91], [17, 82], [8, 77],
    [18, 73], [24, 67], [26, 57], [22, 59], [14, 49], [13, 44], [27, 35], [36, 35],
  ],
  // Japan
  [
    [45, 144], [41, 141], [36, 140], [33, 130], [35, 133], [40, 140],
  ],
  // Sumatra & Java
  [
    [5, 95], [1, 102], [-6, 106], [-8, 114], [-7, 105], [-1, 99],
  ],
  // Borneo & Philippines
  [
    [6, 116], [1, 118], [-3, 115], [-2, 110], [2, 110],
  ],
  [
    [18, 121], [14, 122], [7, 126], [6, 122], [13, 120],
  ],
  // Australia & New Zealand
  [
    [-12, 131], [-12, 137], [-15, 145], [-23, 151], [-33, 152], [-38, 146],
    [-36, 137], [-32, 127], [-34, 115], [-23, 114], [-16, 123],
  ],
  [
    [-36, 175], [-41, 175], [-46, 168], [-42, 171],
  ],
];

const CITIES: readonly CityNode[] = [
  { name: "PHNOM PENH", lat: 11.56, lon: 104.93, primary: true },
  { name: "SINGAPORE", lat: 1.35, lon: 103.82 },
  { name: "TOKYO", lat: 35.68, lon: 139.65 },
  { name: "LONDON", lat: 51.51, lon: -0.13 },
  { name: "ZURICH", lat: 47.37, lon: 8.54 },
  { name: "NEW YORK", lat: 40.71, lon: -74.01 },
  { name: "SAN FRANCISCO", lat: 37.77, lon: -122.42 },
];

const DEG2RAD = Math.PI / 180;

function latLonToVec(latDeg: number, lonDeg: number) {
  const lat = latDeg * DEG2RAD;
  const lon = lonDeg * DEG2RAD;
  const cosLat = Math.cos(lat);
  return {
    x: cosLat * Math.sin(lon),
    y: Math.sin(lat),
    z: cosLat * Math.cos(lon),
  };
}

function projectPoint(
  latDeg: number,
  lonDeg: number,
  rotY: number,
  tiltX: number,
  cx: number,
  cy: number,
  radius: number,
) {
  const v = latLonToVec(latDeg, lonDeg);
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const x1 = v.x * cosY + v.z * sinY;
  const z1 = -v.x * sinY + v.z * cosY;

  const cosX = Math.cos(tiltX);
  const sinX = Math.sin(tiltX);
  const y2 = v.y * cosX - z1 * sinX;
  const z2 = v.y * sinX + z1 * cosX;

  return {
    x: cx + x1 * radius,
    y: cy - y2 * radius,
    z: z2,
    nx: x1,
    ny: y2,
  };
}

function slerpArc(a: LatLon, b: LatLon, t: number): LatLon {
  const va = latLonToVec(a[0], a[1]);
  const vb = latLonToVec(b[0], b[1]);
  const dot = Math.max(-1, Math.min(1, va.x * vb.x + va.y * vb.y + va.z * vb.z));
  const omega = Math.acos(dot);
  if (omega < 0.001) return a;

  const sinOmega = Math.sin(omega);
  const wa = Math.sin((1 - t) * omega) / sinOmega;
  const wb = Math.sin(t * omega) / sinOmega;
  const x = wa * va.x + wb * vb.x;
  const y = wa * va.y + wb * vb.y;
  const z = wa * va.z + wb * vb.z;

  const lat = Math.asin(Math.max(-1, Math.min(1, y))) / DEG2RAD;
  const lon = Math.atan2(x, z) / DEG2RAD;
  return [lat, lon];
}

/**
 * 3D armillary World Atlas globe with spherical shading, inclined orbital
 * rings, glowing great-circle comet packets, and depth-faded global beacons.
 */
export function WorldAtlasCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    let width = 0;
    let height = 0;
    let frame = 0;
    let disposed = false;

    let rotY = -1.75;
    let targetTiltX = 0.26;
    let currentTiltX = 0.26;
    let pointerOffsetY = 0;
    let time = 0;

    const setup = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawOrbitHalf = (
      cx: number,
      cy: number,
      rx: number,
      ry: number,
      tiltRad: number,
      front: boolean,
      strokeStyle: string,
      dashed: boolean,
    ) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tiltRad);
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = front ? 1.1 : 0.75;
      ctx.setLineDash(dashed ? [4, 7] : []);
      ctx.beginPath();
      ctx.ellipse(
        0,
        0,
        rx,
        ry,
        0,
        front ? 0 : Math.PI,
        front ? Math.PI : Math.PI * 2,
      );
      ctx.stroke();
      ctx.restore();
    };

    const drawSatelliteOnOrbit = (
      cx: number,
      cy: number,
      rx: number,
      ry: number,
      tiltRad: number,
      angle: number,
      frontOnly: boolean,
      fillStyle: string,
      glowStyle: string,
    ) => {
      const normAngle = ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const isFront = normAngle <= Math.PI;
      if (isFront !== frontOnly) return;

      const lx = Math.cos(normAngle) * rx;
      const ly = Math.sin(normAngle) * ry;
      const cosT = Math.cos(tiltRad);
      const sinT = Math.sin(tiltRad);
      const sx = cx + lx * cosT - ly * sinT;
      const sy = cy + lx * sinT + ly * cosT;

      ctx.fillStyle = glowStyle;
      ctx.beginPath();
      ctx.arc(sx, sy, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = fillStyle;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.3, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      const theme = document.documentElement.dataset.heritageStyle;
      const palette =
        theme === "oxford"
          ? {
              primary: "156, 184, 224",
              bright: "225, 236, 252",
              arc: "92, 146, 224",
              core: "14, 24, 44",
            }
          : theme === "crimson"
            ? {
                primary: "224, 139, 151",
                bright: "252, 224, 228",
                arc: "198, 56, 78",
                core: "28, 14, 18",
              }
            : {
                primary: "209, 178, 120",
                bright: "238, 220, 182",
                arc: "194, 68, 80",
                core: "24, 19, 14",
              };

      const isMobile = width < 768;
      const cx = isMobile ? width * 0.5 : width * 0.63;
      const cy = isMobile ? height * 0.36 : height * 0.49;
      const radius = isMobile
        ? Math.min(width, height) * 0.4
        : Math.min(width * 0.35, height * 0.46);

      // 1. Deep atmospheric halo behind globe
      const aura = ctx.createRadialGradient(
        cx - radius * 0.25,
        cy - radius * 0.25,
        radius * 0.2,
        cx,
        cy,
        radius * 1.65,
      );
      aura.addColorStop(0, `rgba(${palette.primary}, 0.14)`);
      aura.addColorStop(0.45, `rgba(${palette.arc}, 0.08)`);
      aura.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.65, 0, Math.PI * 2);
      ctx.fill();

      // 2. Back halves of inclined armillary orbital rings (occluded behind sphere)
      drawOrbitHalf(
        cx,
        cy,
        radius * 1.32,
        radius * 0.36,
        -0.38,
        false,
        `rgba(${palette.primary}, 0.14)`,
        true,
      );
      drawOrbitHalf(
        cx,
        cy,
        radius * 1.24,
        radius * 0.28,
        0.52,
        false,
        `rgba(${palette.arc}, 0.16)`,
        false,
      );
      drawSatelliteOnOrbit(
        cx,
        cy,
        radius * 1.32,
        radius * 0.36,
        -0.38,
        time * 0.42,
        false,
        `rgba(${palette.bright}, 0.55)`,
        `rgba(${palette.primary}, 0.14)`,
      );

      // 3. Sculpted 3D sphere shading (gives depth to the globe body)
      const sphereGrad = ctx.createRadialGradient(
        cx - radius * 0.36,
        cy - radius * 0.34,
        radius * 0.08,
        cx,
        cy,
        radius,
      );
      sphereGrad.addColorStop(0, `rgba(${palette.primary}, 0.12)`);
      sphereGrad.addColorStop(0.55, `rgba(${palette.core}, 0.46)`);
      sphereGrad.addColorStop(1, "rgba(6, 5, 4, 0.72)");
      ctx.fillStyle = sphereGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      // 4. Outer compass ticks & degree bezel
      ctx.save();
      ctx.strokeStyle = `rgba(${palette.primary}, 0.15)`;
      ctx.lineWidth = 0.9;
      ctx.setLineDash([3, 7]);
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.11, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([]);
      for (let i = 0; i < 72; i++) {
        const ang = (i * 5 * DEG2RAD) + time * 0.035;
        const isMajor = i % 6 === 0;
        const inner = isMajor ? radius * 1.075 : radius * 1.095;
        const outer = isMajor ? radius * 1.135 : radius * 1.115;
        ctx.strokeStyle = isMajor
          ? `rgba(${palette.bright}, 0.28)`
          : `rgba(${palette.primary}, 0.1)`;
        ctx.lineWidth = isMajor ? 1.1 : 0.7;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * inner, cy + Math.sin(ang) * inner);
        ctx.lineTo(cx + Math.cos(ang) * outer, cy + Math.sin(ang) * outer);
        ctx.stroke();
      }
      ctx.restore();

      // 5. Back-hemisphere faint meridians for crystal-globe transparency
      ctx.strokeStyle = `rgba(${palette.primary}, 0.045)`;
      ctx.lineWidth = 0.6;
      for (let lon = -180; lon < 180; lon += 30) {
        ctx.beginPath();
        let started = false;
        for (let lat = -84; lat <= 84; lat += 8) {
          const p = projectPoint(lat, lon, rotY, currentTiltX, cx, cy, radius);
          if (p.z <= 0) {
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }

      // 6. Front-hemisphere latitude parallels & longitude meridians
      for (let lat = -60; lat <= 60; lat += 30) {
        ctx.beginPath();
        let started = false;
        for (let lon = -180; lon <= 180; lon += 6) {
          const p = projectPoint(lat, lon, rotY, currentTiltX, cx, cy, radius);
          if (p.z > 0) {
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          } else {
            started = false;
          }
        }
        ctx.strokeStyle =
          lat === 0
            ? `rgba(${palette.bright}, 0.24)`
            : `rgba(${palette.primary}, 0.11)`;
        ctx.lineWidth = lat === 0 ? 1 : 0.75;
        ctx.stroke();
      }

      for (let lon = -180; lon < 180; lon += 30) {
        ctx.beginPath();
        let started = false;
        for (let lat = -84; lat <= 84; lat += 6) {
          const p = projectPoint(lat, lon, rotY, currentTiltX, cx, cy, radius);
          if (p.z > 0) {
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          } else {
            started = false;
          }
        }
        ctx.strokeStyle = `rgba(${palette.primary}, 0.11)`;
        ctx.lineWidth = 0.75;
        ctx.stroke();
      }

      // 7. Continents with soft glow edge
      for (const poly of CONTINENTS) {
        ctx.beginPath();
        let hasVisible = false;
        let drawing = false;
        for (let i = 0; i <= poly.length; i++) {
          const [lat, lon] = poly[i % poly.length];
          const p = projectPoint(lat, lon, rotY, currentTiltX, cx, cy, radius);
          if (p.z > -0.05) {
            hasVisible = true;
            const clampScale =
              p.z < 0 ? 1 / Math.max(1, Math.hypot(p.nx, p.ny)) : 1;
            const px = cx + p.nx * clampScale * radius;
            const py = cy - p.ny * clampScale * radius;
            if (!drawing) {
              ctx.moveTo(px, py);
              drawing = true;
            } else {
              ctx.lineTo(px, py);
            }
          } else {
            drawing = false;
          }
        }
        if (hasVisible) {
          ctx.fillStyle = `rgba(${palette.primary}, 0.095)`;
          ctx.fill();
          ctx.strokeStyle = `rgba(${palette.bright}, 0.36)`;
          ctx.lineWidth = 1.15;
          ctx.stroke();
        }
      }

      // 8. Globe atmospheric limb edge
      const limb = ctx.createRadialGradient(
        cx,
        cy,
        radius * 0.86,
        cx,
        cy,
        radius * 1.02,
      );
      limb.addColorStop(0, "rgba(0,0,0,0)");
      limb.addColorStop(0.7, `rgba(${palette.primary}, 0.12)`);
      limb.addColorStop(1, `rgba(${palette.bright}, 0.28)`);
      ctx.strokeStyle = limb;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      // 9. Great-circle arcs & glowing comet signal packets
      const origin = CITIES[0];
      for (let i = 1; i < CITIES.length; i++) {
        const dest = CITIES[i];
        ctx.beginPath();
        let drawing = false;
        const steps = 32;
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const [lat, lon] = slerpArc(
            [origin.lat, origin.lon],
            [dest.lat, dest.lon],
            t,
          );
          const lift = 1 + Math.sin(t * Math.PI) * 0.085;
          const p = projectPoint(
            lat,
            lon,
            rotY,
            currentTiltX,
            cx,
            cy,
            radius * lift,
          );
          if (p.z > 0) {
            if (!drawing) {
              ctx.moveTo(p.x, p.y);
              drawing = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          } else {
            drawing = false;
          }
        }
        ctx.strokeStyle = `rgba(${palette.arc}, 0.42)`;
        ctx.lineWidth = 1.15;
        ctx.stroke();

        // Comet tail along great circle
        const headT = (time * 0.25 + i * 0.16) % 1;
        for (let k = 6; k >= 0; k--) {
          const t = headT - k * 0.018;
          if (t < 0 || t > 1) continue;
          const [plat, plon] = slerpArc(
            [origin.lat, origin.lon],
            [dest.lat, dest.lon],
            t,
          );
          const lift = 1 + Math.sin(t * Math.PI) * 0.085;
          const pp = projectPoint(
            plat,
            plon,
            rotY,
            currentTiltX,
            cx,
            cy,
            radius * lift,
          );
          if (pp.z <= 0.04) continue;
          const alpha = ((7 - k) / 7) * 0.92;
          const size = k === 0 ? 2.5 : 1.8 - k * 0.18;
          ctx.fillStyle =
            k === 0
              ? `rgba(${palette.bright}, ${alpha})`
              : `rgba(${palette.primary}, ${alpha * 0.7})`;
          ctx.beginPath();
          ctx.arc(pp.x, pp.y, Math.max(0.6, size), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 10. Front-hemisphere city beacons with smooth depth-faded labels
      ctx.font = "600 9px ui-monospace, SFMono-Regular, monospace";
      for (const city of CITIES) {
        const p = projectPoint(
          city.lat,
          city.lon,
          rotY,
          currentTiltX,
          cx,
          cy,
          radius,
        );
        if (p.z <= 0.08) continue;

        const depthAlpha = Math.min(1, (p.z - 0.08) / 0.35);

        if (city.primary) {
          const pulse = (time * 0.65) % 1;
          ctx.strokeStyle = `rgba(${palette.bright}, ${(1 - pulse) * 0.75 * depthAlpha})`;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 4 + pulse * 18, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = `rgba(${palette.bright}, ${0.98 * depthAlpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 3.4, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(${palette.bright}, ${0.88 * depthAlpha})`;
          ctx.fillText(city.name, p.x + 8, p.y + 3);
        } else {
          ctx.fillStyle = `rgba(${palette.primary}, ${0.82 * depthAlpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(${palette.primary}, ${0.56 * depthAlpha})`;
          ctx.fillText(city.name, p.x + 6, p.y + 3);
        }
      }

      // 11. Front halves of inclined armillary orbital rings + front satellites
      drawOrbitHalf(
        cx,
        cy,
        radius * 1.32,
        radius * 0.36,
        -0.38,
        true,
        `rgba(${palette.bright}, 0.28)`,
        true,
      );
      drawOrbitHalf(
        cx,
        cy,
        radius * 1.24,
        radius * 0.28,
        0.52,
        true,
        `rgba(${palette.arc}, 0.32)`,
        false,
      );
      drawSatelliteOnOrbit(
        cx,
        cy,
        radius * 1.32,
        radius * 0.36,
        -0.38,
        time * 0.42,
        true,
        `rgba(${palette.bright}, 0.96)`,
        `rgba(${palette.primary}, 0.25)`,
      );
      drawSatelliteOnOrbit(
        cx,
        cy,
        radius * 1.24,
        radius * 0.28,
        0.52,
        -time * 0.31 + 1.8,
        true,
        `rgba(${palette.bright}, 0.92)`,
        `rgba(${palette.arc}, 0.26)`,
      );
    };

    const tick = () => {
      if (disposed) return;
      time += 0.016;
      rotY += 0.0024;
      currentTiltX += (targetTiltX - currentTiltX) * 0.06;
      rotY += pointerOffsetY * 0.0008;
      drawFrame();
      frame = !document.hidden ? window.requestAnimationFrame(tick) : 0;
    };

    const start = () => {
      if (disposed || reduceMotion || frame !== 0) return;
      frame = window.requestAnimationFrame(tick);
    };

    const stop = () => {
      if (frame !== 0) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!finePointer || reduceMotion) return;
      const nx = e.clientX / Math.max(window.innerWidth, 1) - 0.5;
      const ny = e.clientY / Math.max(window.innerHeight, 1) - 0.5;
      targetTiltX = 0.26 + ny * 0.28;
      pointerOffsetY = nx * 1.4;
    };

    const onResize = () => {
      setup();
      drawFrame();
    };

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    setup();
    drawFrame();
    start();

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      disposed = true;
      stop();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="size-full" />;
}
