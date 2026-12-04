import { RESUME_FILE_NAME, RESUME_URL } from '../data/profile.data';

/**
 * Starts the download of the resume PDF.
 * @param document The document that holds the temporary download link.
 */
export function downloadResume(document: Document): void {
  const anchor = document.createElement('a');
  anchor.href = RESUME_URL;
  anchor.download = RESUME_FILE_NAME;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}
