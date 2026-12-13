import gsap from "gsap"
import { reduced, hasHover } from "./motion.js"

/**
 * Dot + ring cursor for fine pointers. Elements with [data-cursor="Texto"] show a small label
 * beside the pointer (never on top of the control); any link or button grows the ring a bit.
 */
function cursor() {
    const $root = document.querySelector("[data-cursor-root]")
    const $dot = document.querySelector("[data-cursor-dot]")
    const $ring = document.querySelector("[data-cursor-ring]")
    const $label = document.querySelector("[data-cursor-label]")

    if (!$root || !hasHover || reduced) {
        $root?.remove()
        return
    }

    $root.classList.remove("hidden")
    gsap.set([$dot, $ring], { xPercent: -50, yPercent: -50, autoAlpha: 0 })

    const OFFSET = 22
    const dotX = gsap.quickTo($dot, "x", { duration: 0.1, ease: "power3" })
    const dotY = gsap.quickTo($dot, "y", { duration: 0.1, ease: "power3" })
    const ringX = gsap.quickTo($ring, "x", { duration: 0.2, ease: "power3" })
    const ringY = gsap.quickTo($ring, "y", { duration: 0.2, ease: "power3" })
    const labelX = gsap.quickTo($label, "x", { duration: 0.2, ease: "power3" })
    const labelY = gsap.quickTo($label, "y", { duration: 0.2, ease: "power3" })

    let visible = false
    let current = null

    window.addEventListener("pointermove", (event) => {
        if (event.pointerType !== "mouse") return
        const { clientX: x, clientY: y } = event
        if (!visible) {
            visible = true
            gsap.set([$dot, $ring], { x, y })
            gsap.set($label, { x: x + OFFSET, y: y + OFFSET })
            gsap.to([$dot, $ring], { autoAlpha: 1, duration: 0.18 })
        }
        dotX(x)
        dotY(y)
        ringX(x)
        ringY(y)
        labelX(x + OFFSET)
        labelY(y + OFFSET)
    })

    document.documentElement.addEventListener("pointerleave", () => {
        visible = false
        gsap.to([$dot, $ring, $label], { autoAlpha: 0, duration: 0.18 })
    })

    function setState(target) {
        if (target === current) return
        current = target
        const label = target?.dataset?.cursor

        gsap.to($ring, {
            width: target ? 52 : 40,
            height: target ? 52 : 40,
            borderColor: target ? "rgba(20,20,20,0.7)" : "rgba(20,20,20,0.4)",
            duration: 0.2,
            ease: "power3.out",
        })
        gsap.to($dot, { scale: target ? 0 : 1, duration: 0.18 })
        if (label) $label.textContent = label
        gsap.to($label, { autoAlpha: label && visible ? 1 : 0, duration: 0.18 })
    }

    document.addEventListener("pointerover", (event) => {
        setState(event.target.closest("[data-cursor], a, button") ?? null)
    })

    window.addEventListener("pointerdown", () => gsap.to($ring, { scale: 0.9, duration: 0.15 }))
    window.addEventListener("pointerup", () => gsap.to($ring, { scale: 1, duration: 0.2 }))
}

export default cursor
