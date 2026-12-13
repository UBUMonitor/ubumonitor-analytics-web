<script lang="ts">
  import { isRecordChartKey, RECORD_CHARTS } from "@/charts/records"
  import ModIcon from "@/components/shared/ModIcon.svelte"
  import RecordIcon from "@/components/shared/RecordIcon.svelte"
  import SelectorPanel from "@/components/shared/SelectorPanel.svelte"
  import { m } from "@/paraglide/messages"
  import { coursesStore } from "@/stores/courses.svelte"
  import { displayStore } from "@/stores/display.svelte"
  import { recordsStore } from "@/stores/records.svelte"
  import type { RecordType } from "@/stores/records.svelte"
  import { usersStore } from "@/stores/users.svelte"
  import { FolderIcon } from "@lucide/svelte"
  import type { Snippet } from "svelte"

  const tabs: Record<RecordType, Snippet> = {
    components,
    events,
    sections,
    modules,
  }

  const displays = Object.entries(RECORD_CHARTS).map(([value, { name }]) => ({
    value,
    name,
  }))

  displayStore.display = displays
  displayStore.selectedDisplay = displays[0].value
  displayStore.showDate = true

  $effect(() => {
    const key = displayStore.selectedDisplay
    if (!isRecordChartKey(key)) return

    const { showScale, intervals, build } = RECORD_CHARTS[key]

    displayStore.showScale = showScale
    displayStore.setInterval(intervals)

    build({
      courseId: coursesStore.currentCourse?.id,
      from: displayStore.from,
      to: displayStore.to,
      interval: displayStore.interval,
      scale: displayStore.scale,
      userItems: usersStore.selectedUsers,
      ...recordsStore.selection,
    }).then((display) => (displayStore.config = display))
  })
</script>

<div class="flex min-h-0 flex-1 flex-col">
  <div class="tabs-border tabs tabs-sm">
    {#each Object.keys(tabs) as RecordType[] as key (key)}
      <input
        type="radio"
        name="records_tabs"
        class="tab"
        aria-label={m[key]()}
        bind:group={recordsStore.selected}
        value={key}
      />
    {/each}
  </div>

  {@render tabs[recordsStore.selected]()}
</div>

{#snippet components()}
  <SelectorPanel
    items={recordsStore.components}
    ariaLabel={m.components()}
    isLoading={recordsStore.isLoading}
    bind:filter={recordsStore.componentsFilter}
  >
    {#snippet row(component)}
      <RecordIcon code={component.code} name={component.name} />
      <span class="truncate">{component.name}</span>
    {/snippet}
  </SelectorPanel>
{/snippet}

{#snippet events()}
  <SelectorPanel
    items={recordsStore.componentsEvents}
    ariaLabel={m.events()}
    isLoading={recordsStore.isLoading}
    bind:filter={recordsStore.componentsEventsFilter}
  >
    {#snippet row(event)}
      {const component = event.component}
      <RecordIcon code={component.code} name={component.name} />
      <span class="truncate" title={event.name}>{event.name}</span>
    {/snippet}
  </SelectorPanel>
{/snippet}

{#snippet sections()}
  <SelectorPanel
    items={recordsStore.sections}
    ariaLabel={m.events()}
    isLoading={recordsStore.isLoading}
    bind:filter={recordsStore.sectionsFilter}
    bind:hidden={recordsStore.sectionsHidden}
    dimmed={({ visible }) => !visible}
  >
    {#snippet row(section)}
      <FolderIcon class="size-7 p-0.5" />
      <span class="truncate">{section.name}</span>
    {/snippet}
  </SelectorPanel>
{/snippet}

{#snippet modules()}
  <SelectorPanel
    items={recordsStore.modules}
    ariaLabel={m.events()}
    isLoading={recordsStore.isLoading}
    bind:filter={recordsStore.modulesFilter}
    bind:hidden={recordsStore.modulesHidden}
    dimmed={({ visible }) => !visible}
  >
    {#snippet row(module)}
      <ModIcon modName={module.modName} name={module.name} />
      <span class="truncate">{module.name}</span>
    {/snippet}
  </SelectorPanel>
{/snippet}
