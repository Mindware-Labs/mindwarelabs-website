/* El muro puede dar varias vueltas. El índice identifica el proyecto y la
   posición indica dónde cae en la vuelta más cercana al observador. */
export function projectIndex(position: number, count: number) {
  return ((position % count) + count) % count;
}

export function nearestPosition(index: number, around: number, count: number) {
  return index + Math.round((around - index) / count) * count;
}
