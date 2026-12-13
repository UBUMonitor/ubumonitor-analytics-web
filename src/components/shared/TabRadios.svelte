<script lang="ts">
  interface TabOption {
    value: string
    name: string
  }

  interface Props {
    name: string
    variant: "border" | "box"
    options: TabOption[]
    value: string
  }

  let { name, variant, options, value = $bindable() }: Props = $props()
</script>

<div class={variant === "border" ? "tabs-border tabs tabs-sm" : "tabs-box tabs"}>
  {#each options as option (option.value)}
    <input
      type="radio"
      {name}
      class="tab"
      aria-label={option.name}
      bind:group={value}
      value={option.value}
    />
  {/each}
</div>
