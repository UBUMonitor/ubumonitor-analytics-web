<script lang="ts">
  import { CircleXIcon } from "@lucide/svelte"
  import type { ClassValue } from "svelte/elements"

  interface Props {
    class?: ClassValue
    message: string
  }

  let { class: className, message }: Props = $props()
</script>

<div role="alert" class={["alert alert-error", className]}>
  <CircleXIcon />
  <span>{message}</span>
</div>
