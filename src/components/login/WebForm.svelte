<script lang="ts">
  import DatabasePasswordInput from "@/components/login/DatabasePasswordInput.svelte"
  import { webLogin } from "@/components/login/auth"
  import ErrorAlert from "@/components/shared/ErrorAlert.svelte"
  import { m } from "@/paraglide/messages"
  import { getErrorMessage } from "@/utils/errors"
  import { onMount } from "svelte"
  import type { EventHandler } from "svelte/elements"

  interface Props {
    host: string
    launchUrl: string
  }

  let { host, launchUrl }: Props = $props()

  let loading = $state(false)
  let errorLogin = $state<string | null>()

  let dbPasswordInput = $state<HTMLInputElement>()

  const handleSubmit: EventHandler<SubmitEvent, HTMLFormElement> = async (event) => {
    try {
      event.preventDefault()
      loading = true
      errorLogin = null

      const dbPassword = event.currentTarget.dbPassword.value as string

      await webLogin(host, dbPassword, launchUrl)
    } catch (e) {
      errorLogin = getErrorMessage(e)
    } finally {
      loading = false
    }
  }

  onMount(() => {
    dbPasswordInput?.focus()
  })
</script>

<form class="fieldset" onsubmit={handleSubmit}>
  <DatabasePasswordInput bind:inputElement={dbPasswordInput} />

  <button class="btn mt-2 btn-primary" disabled={loading}>
    {#if loading}
      <span class="loading loading-spinner"></span>
    {:else}
      {m.login_sso()}
    {/if}
  </button>

  {#if errorLogin}
    <ErrorAlert message={errorLogin} />
  {/if}
</form>
