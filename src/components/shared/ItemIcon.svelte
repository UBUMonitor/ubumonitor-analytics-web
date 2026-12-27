<script lang="ts">
  import SafeImage from "@/components/shared/SafeImage.svelte"
  import {
    CircleQuestionMarkIcon,
    CircleXIcon,
    ComponentIcon,
    FolderIcon,
    GraduationCapIcon,
    SquarePenIcon,
  } from "@lucide/svelte"

  type IconKind = "record" | "module" | "missing" | "folder" | "course" | "manual" | "blocks"

  interface Props {
    kind: IconKind
    value?: string
    alt?: string
  }

  let { kind, value, alt = "" }: Props = $props()

  // Kinds rendered as a lucide icon. "module" (and "record" with a `mod_` value)
  // are rendered as an SVG image from /icons instead.
  const ICONS: Record<Exclude<IconKind, "module">, typeof CircleXIcon> = {
    record: ComponentIcon,
    missing: CircleXIcon,
    folder: FolderIcon,
    course: GraduationCapIcon,
    manual: SquarePenIcon,
    blocks: CircleQuestionMarkIcon,
  }

  const imageSrc = $derived.by(() => {
    if (kind === "module") return `/icons/${value}.svg`
    if (kind === "record" && value?.startsWith("mod_")) return `/icons/${value.slice(4)}.svg`
    return undefined
  })

  const Icon = $derived(kind === "module" ? undefined : ICONS[kind])
</script>

{#if imageSrc}
  <SafeImage class="size-7 shrink-0" src={imageSrc} {alt} />
{:else if Icon}
  <Icon class="size-7 shrink-0 p-0.5" />
{/if}
