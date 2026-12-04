export const RESUME_URL      = '/assets/resume/Gayani_Polireddy_Resume.pdf'
export const RESUME_FILENAME = 'Gayani_Polireddy_Resume.pdf'

export function downloadResume() {
  const anchor = document.createElement('a')
  anchor.href = RESUME_URL
  anchor.download = RESUME_FILENAME
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
}
