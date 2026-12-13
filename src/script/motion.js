import gsap from "gsap"

export const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
export const hasHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches

/** Duration helper: everything is instant for reduced-motion users */
export const d = (seconds) => (reduced ? 0 : seconds)

/** The intro was prepared in <head> (html.intro). Repeat visits get the short version. */
export const introActive = () => document.documentElement.classList.contains("intro")
export const introRepeat = () => document.documentElement.classList.contains("intro-repeat")

const INTRO_EVENT = "intro:done"

/** Emits the hand-over exactly once, whether the intro finished, was skipped or interrupted */
export function markIntroDone() {
    if (window.__introDone) return
    window.__introDone = true
    window.dispatchEvent(new Event(INTRO_EVENT))
}

/** Keyboard users skip the intro: every entrance jumps to its end state */
export function skipIntro() {
    window.__introSkipped = true
    window.dispatchEvent(new Event("intro:skip"))
}

export function onIntroSkip(callback) {
    if (window.__introSkipped) callback()
    else window.addEventListener("intro:skip", callback, { once: true })
}

export function onIntroDone(callback) {
    if (window.__introDone || !introActive()) callback()
    else window.addEventListener(INTRO_EVENT, callback, { once: true })
}

/** Updates --x / --y so the CSS spotlight in .card follows the pointer */
export function spotlight(el) {
    if (!hasHover) return
    el.addEventListener("pointermove", (event) => {
        const rect = el.getBoundingClientRect()
        el.style.setProperty("--x", `${event.clientX - rect.left}px`)
        el.style.setProperty("--y", `${event.clientY - rect.top}px`)
    })
}

/** Subtle 3D tilt towards the pointer, never more than 1° */
export function tilt(el, { max = 1 } = {}) {
    if (!hasHover || reduced) return
    const limit = Math.min(max, 1)

    gsap.set(el, { transformPerspective: 1200 })
    const rotateX = gsap.quickTo(el, "rotationX", { duration: 0.6, ease: "power3" })
    const rotateY = gsap.quickTo(el, "rotationY", { duration: 0.6, ease: "power3" })

    el.addEventListener("pointermove", (event) => {
        const rect = el.getBoundingClientRect()
        const px = (event.clientX - rect.left) / rect.width - 0.5
        const py = (event.clientY - rect.top) / rect.height - 0.5
        rotateY(px * limit * 2)
        rotateX(-py * limit * 2)
    })

    el.addEventListener("pointerleave", () => {
        rotateX(0)
        rotateY(0)
    })
}

/** Element drifts towards the pointer while hovered, at most `range` px */
export function magnetic(el, { range = 4 } = {}) {
    if (!hasHover || reduced) return

    const x = gsap.quickTo(el, "x", { duration: 0.2, ease: "power3" })
    const y = gsap.quickTo(el, "y", { duration: 0.2, ease: "power3" })
    const clamp = gsap.utils.clamp(-range, range)

    el.addEventListener("pointermove", (event) => {
        const rect = el.getBoundingClientRect()
        const px = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)
        const py = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)
        x(clamp(px * range))
        y(clamp(py * range))
    })

    el.addEventListener("pointerleave", () => {
        x(0)
        y(0)
    })
}

export function initCard(el, options) {
    if (!el) return
    spotlight(el)
    tilt(el, options)
}
