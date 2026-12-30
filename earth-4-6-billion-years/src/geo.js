// All public functions use degrees and [longitude, latitude], positive east and north.
export const RAD = Math.PI / 180;
export const wrap = x => ((x + 180) % 360 + 360) % 360 - 180;
export const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
export const frameFor = ma => ma >= 0 && ma <= 540 ? 5 * Math.round(ma / 5) : null;

export function reconstruct(city, frame, db) {
  if (!city || frame === null || frame % 5 !== 0 || frame < 0 || frame > 540) return null;
  if (frame === 0) return [city.lon, city.lat];
  if (!city.plate || frame > city.oldest || frame < city.youngest) return null;
  const q = db.rotations[city.plate]?.[frame / 5];
  if (!q) return null;
  const [i, j, k, w] = q, a = city.lon * RAD, b = city.lat * RAD;
  const x = Math.cos(b)*Math.cos(a), y = Math.cos(b)*Math.sin(a), z = Math.sin(b);
  // v' = v + 2 w (u × v) + 2 u × (u × v). Rotation is relative to anchor 0.
  const p = j*z - k*y, s = k*x - i*z, r = i*y - j*x;
  const xx = x + 2*(w*p + j*r - k*s), yy = y + 2*(w*s + k*p - i*r);
  const zz = z + 2*(w*r + i*s - j*p);
  return [Math.atan2(yy, xx)/RAD, Math.atan2(zz, Math.hypot(xx, yy))/RAD];
}

// Orthographic camera, with north along the top of the viewport.
export function project([lo, la], lon, lat) {
  const d = (lo - lon)*RAD, phi = la*RAD, t = lat*RAD;
  const z = Math.cos(phi)*Math.cos(d), y = Math.sin(phi);
  return [Math.cos(phi)*Math.sin(d), y*Math.cos(t)-z*Math.sin(t), z*Math.cos(t)+y*Math.sin(t)];
}
