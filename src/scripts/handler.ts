import sendKey from './sendKey.ts'
import toggleIcon from './toggleIcon.ts'

export default function handler(): void {
  // One delegated listener for every button, only those with data-post act
  document.addEventListener(
    'click',
    async (event: MouseEvent): Promise<void> => {
      const target: HTMLButtonElement = event.target as HTMLButtonElement
      const dataPost: string | undefined = target.dataset.post
      const dataToggle: string | undefined = target.dataset.toggle
      if (dataPost) {
        // Only toggle the icon if the POST succeeded, keeps icon in sync
        const sent: boolean = await sendKey(dataPost)
        if (sent && dataToggle) {
          toggleIcon(dataToggle)
        }
      }
    }
  )
}
