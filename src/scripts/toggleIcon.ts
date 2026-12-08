// The board cannot read the player state, so the icon is a guess. It drifts if
// the page reloads or the video is controlled from elsewhere.
export default function toggleIcon(data: string): void {
  document.querySelector(`[data-toggle="${data}"]`)?.classList.toggle('clicked')
}
