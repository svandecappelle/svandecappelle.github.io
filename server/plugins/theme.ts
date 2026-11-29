// Dark is the default theme. When the visitor picked light (ThemeToggle.vue
// stores it in localStorage), apply it before the first paint so the page
// never flashes dark first. Injected as the first thing in <head> of every
// prerendered page.
const applySavedTheme =
  "try{if(localStorage.getItem('theme')==='light')document.documentElement.dataset.theme='light'}catch(e){}"

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('render:html', (html) => {
    html.head.unshift(`<script>${applySavedTheme}</script>`)
  })
})
