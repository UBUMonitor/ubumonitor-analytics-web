import type { ChartParams } from "@/charts/records"
import { buildCumulativeData, buildUserSeries, lineChartBase } from "@/charts/records/line-helpers"
import { DASHED_MEAN_STYLE } from "@/charts/shared/constants"
import { m } from "@/paraglide/messages"
import { EMPTY_CHART_MAX_Y, requestLogsStatistics } from "@/services/records/logs-statistics"
import type { DisplayConfig } from "@/stores/display.svelte"

export async function recordsCumulativeChart(params: ChartParams): Promise<DisplayConfig> {
  const { interval, userItems } = params

  const rows = await requestLogsStatistics(params, { fields: ["USER_ID"], interval })
  const isEmpty = rows.length === 0

  const data = buildCumulativeData(rows, params)
  const userSeries = buildUserSeries(userItems, data)

  const meanSeries = {
    name: m.mean(),
    type: "line" as const,
    data: data.columnMean,
    ...DASHED_MEAN_STYLE,
    symbol: "none" as const,
    z: 10,
    tooltip: { show: false },
    silent: true,
  }

  return {
    type: "chart",
    option: {
      ...lineChartBase(interval, data.range),
      yAxis: {
        type: "value",
        min: 0,
        max: isEmpty ? EMPTY_CHART_MAX_Y : undefined,
      },
      series: userItems.length > 1 ? [...userSeries, meanSeries] : userSeries,
    },
  }
}
