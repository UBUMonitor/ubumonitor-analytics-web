<script lang="ts">
  import SafeImage from "@/components/shared/SafeImage.svelte"
  import { ComponentIcon } from "@lucide/svelte"

  interface Props {
    code: string
    name: string
  }

  let { code, name }: Props = $props()
</script>

{#if code.startsWith("mod_")}
  <SafeImage class="size-7 shrink-0" src="/icons/{code.slice(4)}.svg" alt={name} />
{:else}
  <ComponentIcon class="size-7 shrink-0 p-0.5" />
{/if}
