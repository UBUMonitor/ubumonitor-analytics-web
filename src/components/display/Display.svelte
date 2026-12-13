<script lang="ts">
  import ChartComponent from "@/components/display/ChartComponent.svelte"
  import DateTimeFields from "@/components/display/DateTimeFields.svelte"
  import TableComponent from "@/components/display/TableComponent.svelte"
  import Card from "@/components/shared/Card.svelte"
  import TabRadios from "@/components/shared/TabRadios.svelte"
  import { m } from "@/paraglide/messages"
  import { displayStore } from "@/stores/display.svelte"
  import type { StatsInterval } from "@/utils/datetime"

  function intervalLabel(interval: StatsInterval) {
    switch (interval) {
      case "HOURLY":
        return m.hour()
      case "DAILY":
        return m.day()
      case "WEEKLY":
        return m.week()
      case "MONTHLY":
        return m.month()
      case "DAY_OF_WEEK":
        return m.day_of_week()
    }
  }
</script>

<main class="flex size-full flex-col">
  <TabRadios
    name="display_tab"
    variant="box"
    options={displayStore.display}
    bind:value={displayStore.selectedDisplay}
  />

  <Card class="min-h-0 flex-1 p-1">
    {#if displayStore.config.type === "chart"}
      <ChartComponent
        option={displayStore.config.option}
        onTimelineChanged={displayStore.config.onTimelineChanged}
      />
    {:else if displayStore.config.type === "table"}
      <TableComponent option={displayStore.config.option} />
    {/if}
  </Card>

  {#if displayStore.showDate || displayStore.intervalOptions.length > 0 || displayStore.showScale}
    <Card class="mt-2 flex-row justify-between p-2 px-24">
      <div class="flex flex-col gap-2">
        {#if displayStore.showScale}
          <label class="input input-sm">
            <span class="label">{m.suggested_max_scale()}</span>
            <input type="number" bind:value={displayStore.scale} step="10" min="10" />
          </label>
        {/if}
        {#if displayStore.intervalOptions.length > 0}
          <label class="select select-sm">
            <span class="label">{m.group_by()}</span>
            <select name="interval" bind:value={displayStore.interval}>
              {#each displayStore.intervalOptions as interval (interval)}
                <option value={interval}>{intervalLabel(interval)}</option>
              {/each}
            </select>
          </label>
        {/if}
      </div>
      {#if displayStore.showDate}
        <DateTimeFields />
      {/if}
    </Card>
  {/if}
</main>
