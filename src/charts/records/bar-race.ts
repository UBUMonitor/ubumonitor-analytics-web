import type { ChartParams } from "@/charts/records"
import { requestLogsStatistics } from "@/charts/records/shared"
import type { DisplayConfig } from "@/stores/display.svelte"
import { intervalSlotsWithEnd } from "@/utils/datetime"

type BarRaceDatum = {
  id: number
  value: number
  fullName: string
  img: string
  dateLabel: string
}

export async function recordsBarRaceChart(params: ChartParams): Promise<DisplayConfig> {
  const frames = intervalSlotsWithEnd(params.interval, params.from, params.to)

  const rich = Object.fromEntries(
    params.userItems.map((u) => [
      `img${u.id}`,
      {
        width: 60,
        height: 60,
        backgroundColor: { image: u.imageUrl },
      },
    ]),
  )

  const emptyData = params.userItems.map(
    (user) =>
      ({
        id: user.id,
        value: 0,
        fullName: user.name,
        img: user.imageUrl,
        dateLabel: "",
      }) satisfies BarRaceDatum,
  )

  return {
    type: "chart",
    option: {
      title: { right: 10 },
      timeline: {
        bottom: 0,
        left: 0,
        right: 0,
        axisType: "category",
        autoPlay: true,
        loop: false,
        playInterval: 2000,
        data: frames.map(({ label }) => label),
      },
      xAxis: {
        show: false,
      },
      yAxis: {
        type: "category",
        data: params.userItems.map((u) => u.name),
        inverse: true,
        animationDuration: 300,
        animationDurationUpdate: 300,
        max: 4,
      },
      series: [
        {
          realtimeSort: true,
          type: "bar",
          colorBy: "data",
          data: emptyData,
          label: {
            show: true,
            position: "right",
            valueAnimation: true,
            formatter: (p) => `{img${(p.data as BarRaceDatum).id}|}  ${p.value}`,
            rich: rich,
          },
        },
      ],
      animationDuration: 0,
      animationDurationUpdate: 2000,
      animationEasing: "linear",
      animationEasingUpdate: "linear",
      grid: {
        right: 90,
        left: 16,
      },
    },
    onTimelineChanged: async (index) => {
      const frame = frames[index]
      if (!frame) return {}

      const rows = await requestLogsStatistics(
        { ...params, to: frame.end },
        { fields: ["USER_ID"] },
      )

      const totals = new Map<number, number>()
      for (const row of rows) {
        if (row.user) totals.set(row.user.id, (totals.get(row.user.id) ?? 0) + row.value)
      }

      const data = params.userItems.map(
        (user) =>
          ({
            id: user.id,
            value: totals.get(user.id) ?? 0,
            fullName: user.name,
            img: user.imageUrl,
            dateLabel: frame.label,
          }) satisfies BarRaceDatum,
      )

      return {
        title: {
          text: frame.label,
        },
        series: [{ data }],
      }
    },
  }
}
