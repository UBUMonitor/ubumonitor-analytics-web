<script lang="ts">
  import echarts, { type ECOption } from "@/lib/echarts"
  import { getErrorMessage } from "@/utils/errors"
  import { toast } from "svelte-sonner"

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

  function chart(container: HTMLDivElement) {
    const instance = echarts.init(container, "app")
    let requestId = 0

    const observer = new ResizeObserver(() => instance.resize())
    observer.observe(container)

    async function updateTimeline(index: number) {
      const currentRequestId = ++requestId

      if (!onTimelineChanged) return

      try {
        const update = await onTimelineChanged(index)
        if (currentRequestId === requestId) instance.setOption(update)
      } catch (error) {
        if (currentRequestId !== requestId) return
        console.error(error)
        toast.error(getErrorMessage(error))
      }
    }

    function handleTimelineChanged(event: unknown) {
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
