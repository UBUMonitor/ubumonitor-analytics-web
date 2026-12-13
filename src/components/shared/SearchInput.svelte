<script lang="ts">
  import { m } from "@/paraglide/messages"

  interface Props {
    value: string
    class?: string
  }

  let { value = $bindable(), class: className = "" }: Props = $props()
</script>

<input
  class={["input input-sm", className]}
  name="filter"
  type="search"
  autocomplete="off"
  placeholder={m.filter()}
  bind:value
/>
