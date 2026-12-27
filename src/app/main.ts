import App from "@/app/App.svelte"
import "@/app/app.css"
import { getLocale } from "@/paraglide/runtime"
import { Settings } from "luxon"
import { mount } from "svelte"

const locale = getLocale()
document.documentElement.lang = locale
Settings.defaultLocale = locale

const app = mount(App, {
  target: document.getElementById("app")!,
})

export default app
