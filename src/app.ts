import './app.css'
import './scripts/reload.js'
import handler from './scripts/handler.ts'

document.addEventListener('DOMContentLoaded', (): void => {
  handler()
})
