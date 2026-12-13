<script lang="ts">
  import DatabasePasswordInput from "@/components/login/DatabasePasswordInput.svelte"
  import { webLogin } from "@/components/login/auth"
  import ErrorAlert from "@/components/shared/ErrorAlert.svelte"
  import SubmitButton from "@/components/shared/SubmitButton.svelte"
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

  <SubmitButton class="mt-2 btn-primary" {loading}>{m.login_sso()}</SubmitButton>

  {#if errorLogin}
    <ErrorAlert message={errorLogin} />
  {/if}
</form>
