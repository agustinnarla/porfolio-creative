import gsap from "gsap"
import { SplitText } from "gsap/SplitText"
import { createModal } from "./modal.js"
import { reduced, initCard, onIntroDone, onIntroSkip, introActive, introRepeat } from "./motion.js"

gsap.registerPlugin(SplitText)

function aboutAnimation() {
    const $about = document.querySelector("[data-about]")
    const $name = document.querySelector("[data-about-name-visual]")
    const $role = document.querySelector("[data-about-role]")
    const $open = document.querySelector("[data-about-open]")
    const $modal = document.querySelector("[data-about-modal]")

    if (!$about) return

    initCard($about, { max: 1 })

    // The dialog needs JS: show its trigger only once it works, and drop the no-JS links
    if ($modal && $open) {
        const modal = createModal($modal)
        $open.addEventListener("click", modal.open)
        $open.hidden = false
        $about.querySelectorAll("[data-nojs-only]").forEach((el) => (el.hidden = true))
    }

    // Name: letters rise from a mask while the stack comes in. The H1 keeps its
    // accessible name from the sr-only copy; the visual copy is aria-hidden.
    if (reduced || !$name || !introActive() || introRepeat()) return

    const split = SplitText.create($name, { type: "chars,lines", mask: "lines", aria: "none" })
    gsap.set(split.chars, { yPercent: 110 })
    gsap.set($role, { autoAlpha: 0, y: 12 })

    const tl = gsap
        .timeline({ paused: true, onComplete: () => split.revert() })
        .to(split.chars, { yPercent: 0, duration: 0.5, stagger: 0.02, ease: "expo.out" })
        .to($role, { autoAlpha: 1, y: 0, duration: 0.4, ease: "expo.out", clearProps: "all" }, 0.2)

    onIntroDone(() => tl.play())
    onIntroSkip(() => tl.progress(1))
}

export default aboutAnimation
