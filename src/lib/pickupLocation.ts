export type PickupPoint = { latitude: number; longitude: number };

export function validPoint(point: Partial<PickupPoint>): point is PickupPoint {
  const { latitude, longitude } = point;
  return typeof latitude === "number" && Math.abs(latitude) <= 90 &&
    typeof longitude === "number" && Math.abs(longitude) <= 180 &&
    (latitude !== 0 || longitude !== 0);
}

export function mapLink(point: PickupPoint) {
  return `https://www.google.com/maps/search/?api=1&query=${point.latitude},${point.longitude}`;
}

export function parsePoint(input: string) {
  const match = input.trim().match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
  if (!match) return null;
  const point = { latitude: Number(match[1]), longitude: Number(match[2]) };
  return validPoint(point) ? point : null;
}
