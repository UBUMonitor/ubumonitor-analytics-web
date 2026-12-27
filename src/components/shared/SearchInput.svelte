<script lang="ts">
  import { m } from "@/paraglide/messages"
  import type { ClassValue } from "svelte/elements"

  interface Props {
    class?: ClassValue
    value: string
  }

  let { class: className, value = $bindable() }: Props = $props()
</script>

<input
  class={["input input-sm", className]}
  name="filter"
  type="search"
  autocomplete="off"
  placeholder={m.filter()}
  bind:value
/>
