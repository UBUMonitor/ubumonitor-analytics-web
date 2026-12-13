<script lang="ts">
  import { GRADE_CHARTS, isGradeChartKey } from "@/charts/grades"
  import ItemIcon from "@/components/shared/ItemIcon.svelte"
  import SelectorPanel from "@/components/shared/SelectorPanel.svelte"
  import { m } from "@/paraglide/messages"
  import { coursesStore } from "@/stores/courses.svelte"
  import { displayStore } from "@/stores/display.svelte"
  import { gradesStore } from "@/stores/grades.svelte"
  import { recordsStore } from "@/stores/records.svelte"
  import { usersStore } from "@/stores/users.svelte"
  import "@lucide/svelte"

  const displays = Object.entries(GRADE_CHARTS).map(([value, { name }]) => ({
    value,
    name,
  }))

  displayStore.display = displays
  displayStore.selectedDisplay = displays[0].value
  displayStore.showDate = false
  displayStore.showScale = false
  displayStore.intervalOptions = []

  $effect(() => {
    const key = displayStore.selectedDisplay
    if (!isGradeChartKey(key)) return

    GRADE_CHARTS[key]
      .build({
        courseId: coursesStore.currentCourse?.id,
        gradeItems: gradesStore.filteredGrades.filter(({ checked }) => checked),
        userItems: usersStore.selectedUsers,
      })
      .then((display) => (displayStore.config = display))
  })
</script>

<SelectorPanel
  items={gradesStore.filteredGrades}
  ariaLabel={m.grades()}
  isLoading={gradesStore.isLoading}
  bind:filter={gradesStore.gradesFilter}
  isTree
>
  {#snippet row({ itemType, moduleId, name })}
    {#if itemType === "MOD" && moduleId != null}
      {const modName = $derived(recordsStore.modules.find(({ id }) => id === moduleId)?.modName)}
      <ItemIcon kind={modName ? "module" : "missing"} value={modName} alt={modName} />
    {:else if itemType === "CATEGORY"}
      <ItemIcon kind="folder" />
    {:else if itemType === "COURSE"}
      <ItemIcon kind="course" />
    {:else if itemType === "MANUAL"}
      <ItemIcon kind="manual" />
    {:else if itemType === "BLOCKS"}
      <ItemIcon kind="blocks" />
    {/if}
    <span class="min-w-0 flex-1 truncate">{name}</span>
  {/snippet}
</SelectorPanel>
