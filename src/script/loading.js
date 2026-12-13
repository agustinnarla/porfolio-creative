import gsap from "gsap"
import { SplitText } from "gsap/SplitText"
import { markIntroDone, skipIntro, introActive, introRepeat } from "./motion.js"

gsap.registerPlugin(SplitText)

/**
 * Ink intro: name + bar, then the board. Only runs when <head> prepared it (html.intro).
 * Up to ~1.2s on the first visit and ~0.4s on a repeat visit. Keyboard focus ends it at once.
 * Whatever happens (finish, skip, interruption) the loader is removed, the hiding styles are
 * cleared and markIntroDone() fires once.
 */
function loadingAnimation() {
    const root = document.documentElement
    const $loader = document.querySelector("[data-loader]")
    const reveals = gsap.utils.toArray("[data-reveal]")

    let split
    let tl
    let cleaned = false

    function cleanup() {
        if (cleaned) return
        cleaned = true
        window.removeEventListener("keydown", onKey, true)
        tl?.kill()
        split?.revert()
        $loader?.remove()
        gsap.set(reveals, { clearProps: "opacity,visibility,transform" })
        root.classList.remove("intro", "intro-repeat")
        markIntroDone()
    }

    function onKey(event) {
        if (event.key === "Tab" || event.key === "Enter" || event.key === " " || event.key === "Escape") {
            tl?.progress(1)
            cleanup()
            skipIntro()
        }
    }

    if (!$loader || !introActive() || window.__introDone) {
        cleanup()
        return
    }

    try {
        const $title = $loader.querySelector("[data-loader-title]")
        const $subtitle = $loader.querySelector("[data-loader-subtitle]")
        const $count = $loader.querySelector("[data-loader-count]")
        const $bar = $loader.querySelector("[data-loader-bar]")
        const $meta = $loader.querySelectorAll("[data-loader-meta]")

        window.addEventListener("keydown", onKey, true)
        tl = gsap.timeline({ defaults: { ease: "expo.out" }, onComplete: cleanup })

        if (introRepeat()) {
            // Repeat visit: the name is already on screen, just hand over (~0.4s)
            if ($count) $count.textContent = "100"
            gsap.set($bar, { scaleX: 1 })
            tl.to($loader, { autoAlpha: 0, duration: 0.25, ease: "power2.out" }, 0)
                .add(markIntroDone, 0)
                .fromTo(reveals, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.015 }, 0.05)
            return
        }

        // No waiting for fonts: the masks keep the glyphs tidy if the font swaps in
        split = SplitText.create($title, { type: "chars", mask: "chars", aria: "none" })
        const counter = { value: 0 }

        tl.from(split.chars, { yPercent: 115, duration: 0.45, stagger: 0.015 }, 0)
            .from([$subtitle, ...$meta], { autoAlpha: 0, y: 8, duration: 0.3 }, 0.05)
            .to(
                counter,
                {
                    value: 100,
                    duration: 0.55,
                    ease: "power2.inOut",
                    onUpdate: () => $count && ($count.textContent = String(Math.round(counter.value))),
                },
                0
            )
            .to($bar, { scaleX: 1, duration: 0.55, ease: "power2.inOut" }, 0)
            .add(markIntroDone, 0.45)
            .to($loader, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.45, ease: "expo.inOut" }, 0.5)
            .fromTo(
                reveals,
                { autoAlpha: 0, y: 32 },
                { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.03 },
                0.5
            )
    } catch (error) {
        cleanup()
        throw error
    }
}

export default loadingAnimation
