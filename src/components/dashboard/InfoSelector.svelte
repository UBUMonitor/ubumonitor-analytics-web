<script lang="ts">
  import GradesSelector from "@/components/dashboard/GradesSelector.svelte"
  import RecordsSelector from "@/components/dashboard/RecordsSelector.svelte"
  import Card from "@/components/shared/Card.svelte"
  import TabRadios from "@/components/shared/TabRadios.svelte"
  import { m } from "@/paraglide/messages"

  type Info = "records" | "grades"

  let selectedTab = $state<Info>("records")

  const tabs = {
    records: {
      label: m.records(),
      component: RecordsSelector,
    },
    grades: {
      label: m.grades(),
      component: GradesSelector,
    },
  } as const

  const SelectedComponent = $derived(tabs[selectedTab].component)
  const tabOptions = Object.entries(tabs).map(([value, tab]) => ({
    value,
    name: tab.label,
  }))
</script>

<Card class="min-h-0 flex-1 p-1">
  <TabRadios name="main_tabs" variant="border" options={tabOptions} bind:value={selectedTab} />
  <SelectedComponent />
</Card>
