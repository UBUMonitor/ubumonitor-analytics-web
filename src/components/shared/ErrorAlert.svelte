<script lang="ts">
  import { CircleXIcon } from "@lucide/svelte"

  interface Props {
    message: string
  }

  let { message }: Props = $props()
</script>

<div role="alert" class="alert alert-error">
  <CircleXIcon />
  <span>{message}</span>
</div>
