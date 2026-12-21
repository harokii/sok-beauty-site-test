/** Кадр уже 1440px не растягивается во всю ширину окна. */
export function fillsFullWidth(width: number | undefined): boolean {
  return width === undefined || width >= 1440;
}
