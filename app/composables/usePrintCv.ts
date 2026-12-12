/**
 * Opens the browser print dialog ("Save as PDF") for the CV.
 * The document title becomes the default PDF file name, so it is swapped
 * for a clearer one while the dialog is open.
 */
export function usePrintCv() {
  const { site } = useAppConfig()

  return () => {
    const previous = document.title
    document.title = `CV ${site.name}`

    const restore = () => {
      document.title = previous
      window.removeEventListener('afterprint', restore)
    }
    window.addEventListener('afterprint', restore)
    window.print()
  }
}
