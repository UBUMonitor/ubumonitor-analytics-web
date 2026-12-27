import type { DisplayConfig } from "@/stores/display.svelte"
import { format } from "echarts/core"
import type { TooltipMarker } from "echarts/types/src/util/format.js"

const { encodeHTML } = format

export const EMPTY_CHART_CONFIG: DisplayConfig = { type: "chart", option: {} }
export const DASHED_MEAN_STYLE = {
  lineStyle: { type: "dashed" as const },
  itemStyle: { color: "#000000" },
} as const
export const SCROLL_LEGEND = {
  type: "scroll" as const,
  top: "top" as const,
  left: "center" as const,
} as const

export function round2(value: number): number {
  return Math.round(value * 100) / 100
}

type BasicTooltipParams = {
  userName: string
  name: string
  img: string
  marker?: TooltipMarker
  value: number
}

const STYLES = {
  root: "line-height:1",
  img: "width:100px;height:100px;border-radius:4px;object-fit:cover;display:block",
  userName: "margin-top:10px",
  row: "margin-top:10px;display:flex;align-items:center;justify-content:space-between;gap:20px",
  label: "display:flex;align-items:center;gap:2px",
  value: "font-weight:900",
} as const

export function basicTooltip({
  userName,
  name,
  img,
  marker = "",
  value,
}: BasicTooltipParams): string {
  const safeUserName = encodeHTML(userName)
  const safeName = encodeHTML(name)
  const safeImg = encodeHTML(img)
  const safeValue = encodeHTML(String(value ?? "-"))

  return `
    <div style="${STYLES.root}">
      <img src="${safeImg}" alt="${safeUserName}" style="${STYLES.img}">
      <div style="${STYLES.userName}">${safeUserName}</div>
      <div style="${STYLES.row}">
        <span style="${STYLES.label}">${marker}<span>${safeName}</span></span>
        <span style="${STYLES.value}">${safeValue}</span>
      </div>
    </div>
  `.trim()
}

export function tooltipRow(marker: string, label: string, value: string | number): string {
  return `<div style="margin-top:10px">${marker}<span style="margin-left:2px">${label}</span><span style="float:right;margin-left:20px;font-weight:900">${value}</span></div>`
}

export function tooltipImage(url: string): string {
  return `<img src="${encodeHTML(url)}" width="100" height="100" style="border-radius:4px;object-fit:cover">`
}
