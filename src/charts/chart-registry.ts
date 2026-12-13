export type ChartDefinition = {
  name: string
}

export function isChartKey<T extends Record<string, ChartDefinition>>(
  charts: T,
  value: string,
): value is keyof T & string {
  return Object.hasOwn(charts, value)
}
