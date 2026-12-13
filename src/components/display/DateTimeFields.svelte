<script lang="ts">
  import { m } from "@/paraglide/messages"
  import { displayStore } from "@/stores/display.svelte"
  import { fromDateTimeInput, toDateTimeInput } from "@/utils/datetime"
  import { DateTime } from "luxon"

  const minDate = toDateTimeInput(DateTime.now().minus({ years: 5 }).startOf("day"))
  const maxDate = toDateTimeInput(DateTime.now().plus({ day: 1 }).startOf("day"))
</script>

<div class="flex flex-col gap-2">
  <label class="input w-sm input-sm">
    <span class="label flex-1">{m.start_datetime()}</span>
    <input
      type="datetime-local"
      class="w-auto flex-1"
      value={toDateTimeInput(displayStore.from)}
      onchange={(e) => (displayStore.from = fromDateTimeInput(e.currentTarget.value))}
      required
      step="1"
      min={minDate}
      max={maxDate}
    />
  </label>

  <label class="input w-sm input-sm">
    <span class="label flex-1">{m.end_datetime()}</span>
    <input
      type="datetime-local"
      class="w-auto flex-1"
      value={toDateTimeInput(displayStore.to)}
      onchange={(e) => (displayStore.to = fromDateTimeInput(e.currentTarget.value))}
      required
      step="1"
      min={minDate}
      max={maxDate}
    />
  </label>
</div>
