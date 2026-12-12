import { config, library } from '@fortawesome/fontawesome-svg-core'
import {
  faAngular,
  faDocker,
  faGithub,
  faGolang,
  faHtml5,
  faJava,
  faJs,
  faLinux,
  faNodeJs,
  faPython,
} from '@fortawesome/free-brands-svg-icons'
import {
  faArrowLeft,
  faArrowRight,
  faArrowUpRightFromSquare,
  faCodeBranch,
  faCodeCommit,
  faCodePullRequest,
  faFilePdf,
  faMoon,
  faStar,
  faSun,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import '@fortawesome/fontawesome-svg-core/styles.css'

// Styles are imported above so SSR output doesn't flash unstyled icons.
config.autoAddCss = false

// Brand icons referenced by name from content/cv/tags.yml
library.add(
  faAngular,
  faDocker,
  faGithub,
  faGolang,
  faHtml5,
  faJava,
  faJs,
  faLinux,
  faNodeJs,
  faPython,
  faArrowLeft,
  faArrowRight,
  faArrowUpRightFromSquare,
  faCodeBranch,
  faCodeCommit,
  faCodePullRequest,
  faFilePdf,
  faMoon,
  faStar,
  faSun,
)

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.component('FontAwesomeIcon', FontAwesomeIcon)
})
