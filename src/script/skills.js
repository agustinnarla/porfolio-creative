import gsap from "gsap"
import { reduced, hasHover, initCard } from "./motion.js"

/**
 * Two rows of tools. At rest (no JS, paused, narrow screens or reduced motion) every tool is
 * listed once in wrapping rows, without mask or transforms. In motion each row gets one
 * aria-hidden copy so the loop is seamless and screen readers still hear each name once.
 */
function skillsAnimation() {
    const $skills = document.querySelector("[data-skills]")
    if (!$skills) return

    initCard($skills)

    const rows = gsap.utils.toArray("[data-marquee]", $skills)
    const $toggle = $skills.querySelector("[data-skills-toggle]")
    const $label = $skills.querySelector("[data-skills-toggle-label]")
    const $iconPause = $skills.querySelector("[data-skills-icon-pause]")
    const $iconPlay = $skills.querySelector("[data-skills-icon-play]")
    const narrow = window.matchMedia("(max-width: 639px)")

    let paused = false
    let loops = []

    function start() {
        $skills.dataset.skillsMode = "marquee"
        loops = rows.map((row) => {
            const items = [...row.children]
            items.forEach((item) => {
                const clone = item.cloneNode(true)
                clone.setAttribute("aria-hidden", "true")
                clone.dataset.clone = ""
                row.append(clone)
            })
            const firstClone = row.querySelector("[data-clone]")
            const distance = () => firstClone.offsetLeft - items[0].offsetLeft
            const direction = Number(row.dataset.direction)

            gsap.set(row, { x: direction > 0 ? () => -distance() : 0 })
            return gsap.to(row, {
                x: direction > 0 ? 0 : () => -distance(),
                duration: 28,
                ease: "none",
                repeat: -1,
            })
        })
    }

    function stop() {
        loops.forEach((loop) => loop.kill())
        loops = []
        rows.forEach((row) => {
            row.querySelectorAll("[data-clone]").forEach((clone) => clone.remove())
            gsap.set(row, { clearProps: "transform" })
        })
        $skills.dataset.skillsMode = "static"
    }

    function update() {
        const canMove = !reduced && !narrow.matches
        const shouldMove = canMove && !paused
        if ($toggle) {
            $toggle.hidden = !canMove
            $toggle.setAttribute("aria-pressed", String(paused))
            if ($label) $label.textContent = paused ? "Reanudar" : "Pausar"
            $iconPause?.classList.toggle("hidden", paused)
            $iconPlay?.classList.toggle("hidden", !paused)
        }
        if (shouldMove && !loops.length) start()
        if (!shouldMove && loops.length) stop()
    }

    $toggle?.addEventListener("click", () => {
        paused = !paused
        update()
    })
    narrow.addEventListener("change", update)

    // Hover only slows the loop down; it never overrides a chosen pause
    if (hasHover) {
        $skills.addEventListener("pointerenter", () => loops.forEach((loop) => gsap.to(loop, { timeScale: 0.25, duration: 0.2 })))
        $skills.addEventListener("pointerleave", () => loops.forEach((loop) => gsap.to(loop, { timeScale: 1, duration: 0.2 })))
    }

    window.addEventListener("resize", () => loops.forEach((loop) => loop.invalidate()))

    update()
}

export default skillsAnimation
