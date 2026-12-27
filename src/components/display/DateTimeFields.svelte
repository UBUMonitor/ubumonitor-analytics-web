<script lang="ts">
  import { m } from "@/paraglide/messages"
  import { displayStore } from "@/stores/display.svelte"
  import { fromDateTimeInput, toDateTimeInput } from "@/utils/datetime"
  import { DateTime } from "luxon"

  const minDate = toDateTimeInput(DateTime.now().minus({ years: 5 }).startOf("day"))
  const maxDate = toDateTimeInput(DateTime.now().plus({ day: 1 }).startOf("day"))
</script>

<div class="flex flex-col gap-2">
  {@render field(m.start_datetime(), displayStore.from, (value) => (displayStore.from = value))}
  {@render field(m.end_datetime(), displayStore.to, (value) => (displayStore.to = value))}
</div>

{#snippet field(label: string, value: DateTime<true>, onChange: (value: DateTime<true>) => void)}
  <label class="input w-sm input-sm">
    <span class="label flex-1">{label}</span>
    <input
      type="datetime-local"
      class="w-auto flex-1"
      value={toDateTimeInput(value)}
      onchange={(event) => onChange(fromDateTimeInput(event.currentTarget.value))}
      required
      step="1"
      min={minDate}
      max={maxDate}
    />
  </label>
{/snippet}
