import { createAppRouter } from './router'

/** The one router the browser app uses (tests and the prerender make their own). */
export const router = createAppRouter()
