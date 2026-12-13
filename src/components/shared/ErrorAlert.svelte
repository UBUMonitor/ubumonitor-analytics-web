<script lang="ts">
  import { CircleXIcon } from "@lucide/svelte"

  interface Props {
    message: string
    class?: string
  }

  let { message, class: className = "" }: Props = $props()
</script>

<div role="alert" class={["alert alert-error", className]}>
  <CircleXIcon />
  <span>{message}</span>
</div>
