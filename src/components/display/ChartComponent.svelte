<script lang="ts">
  import { getErrorMessage } from "@/error/errors"
  import echarts, { type ECOption } from "@/services/display/echarts"
  import { toast } from "svelte-sonner"
  import type { Attachment } from "svelte/attachments"

  interface Props {
    option: ECOption
    onTimelineChanged?: (index: number) => Promise<ECOption>
  }

  let { option, onTimelineChanged }: Props = $props()

  const CHART_GRID = {
    right: 16,
    bottom: 16,
    left: 16,
    outerBoundsMode: "same",
  } as const

  const chart: Attachment<HTMLDivElement> = (container) => {
    const instance = echarts.init(container, "app")
    let requestId = 0

    const observer = new ResizeObserver(() => instance.resize())
    observer.observe(container)

    const updateTimeline = async (index: number) => {
      if (!onTimelineChanged) return

      const currentRequestId = ++requestId
      try {
        const update = await onTimelineChanged(index)
        if (currentRequestId === requestId) instance.setOption(update)
      } catch (error) {
        if (currentRequestId !== requestId) return
        console.error(error)
        toast.error(getErrorMessage(error))
      }
    }

    const handleTimelineChanged = (event: unknown) => {
      if (
        typeof event !== "object" ||
        event === null ||
        !("currentIndex" in event) ||
        typeof event.currentIndex !== "number"
      ) {
        return
      }

      void updateTimeline(event.currentIndex)
    }

    instance.on("timelinechanged", handleTimelineChanged)

    $effect(() => {
      instance.setOption({ grid: CHART_GRID, ...option }, { notMerge: true })
      void updateTimeline(0)
    })

    return () => {
      instance.off("timelinechanged", handleTimelineChanged)
      observer.disconnect()
      instance.dispose()
    }
  }
</script>

<div class="size-full" {@attach chart}></div>
