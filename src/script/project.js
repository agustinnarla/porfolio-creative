import gsap from "gsap"
import { Draggable } from "gsap/Draggable"
import { createModal } from "./modal.js"
import { reduced, hasHover, d, spotlight, onIntroDone, onIntroSkip, introActive, introRepeat } from "./motion.js"

gsap.registerPlugin(Draggable)

const VISIBLE_BEHIND = 3

/**
 * Before this runs the cards are in flow with real demo / code links. The carousel only takes
 * over (grid stack, controls, "Ver proyecto") once every handler is in place; if anything
 * throws on the way, the page goes back to that fallback so the five projects stay readable.
 */
function projectAnimation() {
    const $section = document.querySelector("[data-projects]")
    try {
        initCarousel()
    } catch (error) {
        restoreFallback($section)
        throw error
    }
}

function restoreFallback($section) {
    if (!$section) return
    delete $section.dataset.ready
    $section.querySelectorAll("[data-project-card]").forEach((card) => {
        Draggable.get(card)?.kill()
        gsap.killTweensOf(card)
        // Only what GSAP set: the inline colors of each card stay
        gsap.set(card, { clearProps: "transform,transformOrigin,opacity,visibility,zIndex" })
        card.inert = false
        card.removeAttribute("aria-hidden")
    })
    $section.querySelectorAll("[data-js-only]").forEach((el) => (el.hidden = true))
    $section.querySelectorAll("[data-nojs-only]").forEach((el) => (el.hidden = false))
}

function initCarousel() {
    const $section = document.querySelector("[data-projects]")
    const $stack = document.querySelector("[data-project-stack]")
    const cards = gsap.utils.toArray("[data-project-card]")
    const $current = document.querySelector("[data-project-current]")
    const $live = document.querySelector("[data-project-live]")
    const $prev = document.querySelector("[data-project-prev]")
    const $next = document.querySelector("[data-project-next]")
    const $json = document.querySelector("[data-projects-json]")

    if (!$section || !$stack || !cards.length) return

    const projects = $json ? JSON.parse($json.textContent) : []
    let order = [...cards]
    let busy = false

    spotlight($section)

    /* ---------- Stack layout ---------- */

    function slot(index) {
        const hidden = index > VISIBLE_BEHIND
        const depth = Math.min(index, VISIBLE_BEHIND)
        return {
            x: 0,
            y: depth * 12,
            scale: 1 - depth * 0.04,
            rotation: index === 0 ? 0 : index % 2 ? 0.8 : -0.8,
            zIndex: cards.length - index,
            autoAlpha: hidden ? 0 : 1,
        }
    }

    const frontButton = () => order[0].querySelector("[data-project-open]")

    /** Only the front card takes events and focus; everything else is inert and hidden from AT */
    function applyState({ announce = false } = {}) {
        order.forEach((card, index) => {
            const isFront = index === 0
            card.inert = !isFront
            if (isFront) card.removeAttribute("aria-hidden")
            else card.setAttribute("aria-hidden", "true")
            draggables.get(card)?.[isFront ? "enable" : "disable"]()
        })

        const position = cards.indexOf(order[0])
        if ($current) $current.textContent = String(position + 1).padStart(2, "0")
        if (announce && $live) $live.textContent = `Proyecto ${position + 1} de ${cards.length}: ${projects[position]?.title ?? ""}`
    }

    function layout(duration = 0.6, skip) {
        order.forEach((card, index) => {
            if (card === skip) return
            gsap.to(card, { ...slot(index), duration: d(duration), ease: "expo.out", overwrite: "auto" })
        })
    }

    /** Front card leaves towards `direction` (-1 left, 1 right) and goes to the back */
    function sendToBack(direction = -1) {
        if (busy) return
        busy = true
        const card = order[0]
        const hadFocus = card.contains(document.activeElement)
        const width = $stack.offsetWidth

        order.push(order.shift())
        applyState({ announce: true })
        if (hadFocus) frontButton()?.focus({ preventScroll: true })
        layout(0.6, card)

        gsap.set(card, { zIndex: cards.length + 1 })
        gsap.to(card, {
            x: direction * width * 1.15,
            rotation: direction * 10,
            duration: d(0.4),
            ease: "power2.in",
            overwrite: "auto",
            onComplete: () => {
                gsap.set(card, slot(order.indexOf(card)))
                busy = false
            },
        })
    }

    /** Last card comes back to the front from the right */
    function bringBack() {
        if (busy) return
        busy = true
        const hadFocus = order[0].contains(document.activeElement)
        const card = order.pop()
        order.unshift(card)

        gsap.set(card, {
            x: $stack.offsetWidth * 1.15,
            y: 0,
            scale: 1,
            rotation: 10,
            zIndex: cards.length + 1,
            autoAlpha: 1,
        })
        applyState({ announce: true })
        if (hadFocus) frontButton()?.focus({ preventScroll: true })
        layout()
        gsap.delayedCall(d(0.35), () => (busy = false))
    }

    /* ---------- Drag ---------- */

    const draggables = new Map()

    cards.forEach((card) => {
        gsap.set(card, { transformOrigin: "50% 100%" })
        const [draggable] = Draggable.create(card, {
            type: "x",
            zIndexBoost: false,
            dragClickables: false,
            allowNativeTouchScrolling: true,
            minimumMovement: 6,
            onPress() {
                gsap.killTweensOf(card, "rotation")
            },
            onDrag() {
                gsap.set(card, { rotation: this.x * 0.03 })
            },
            onRelease() {
                const threshold = $stack.offsetWidth * 0.22
                if (Math.abs(this.x) > threshold) {
                    sendToBack(Math.sign(this.x))
                } else {
                    gsap.to(card, { x: 0, rotation: 0, duration: d(0.5), ease: "expo.out" })
                }
            },
        })
        draggables.set(card, draggable)
    })

    $next?.addEventListener("click", () => sendToBack(-1))
    $prev?.addEventListener("click", bringBack)

    $section.addEventListener("keydown", (event) => {
        if (event.target.closest("dialog")) return
        if (event.key === "ArrowRight") {
            event.preventDefault()
            sendToBack(-1)
        }
        if (event.key === "ArrowLeft") {
            event.preventDefault()
            bringBack()
        }
    })

    /* ---------- Visual parallax on the front card (illustration only) ---------- */

    if (hasHover && !reduced) {
        cards.forEach((card) => {
            const $visual = card.querySelector("[data-project-visual]")
            if (!$visual) return
            const vx = gsap.quickTo($visual, "x", { duration: 0.6, ease: "power3" })
            const vy = gsap.quickTo($visual, "y", { duration: 0.6, ease: "power3" })

            card.addEventListener("pointermove", (event) => {
                const rect = card.getBoundingClientRect()
                vx(((event.clientX - rect.left) / rect.width - 0.5) * -12)
                vy(((event.clientY - rect.top) / rect.height - 0.5) * -12)
            })
            card.addEventListener("pointerleave", () => {
                vx(0)
                vy(0)
            })
        })
    }

    /* ---------- Intro ---------- */

    order.forEach((card, index) => gsap.set(card, slot(index)))
    applyState()

    if (!reduced && introActive()) {
        const fast = introRepeat()
        gsap.set(cards, { y: "+=96", rotation: (i) => (i % 2 ? 4 : -4), autoAlpha: 0 })
        const entrance = gsap.timeline({ paused: true })
        order.forEach((card, index) => {
            entrance.to(card, { ...slot(index), duration: fast ? 0.3 : 0.6, ease: "expo.out" }, (order.length - index) * (fast ? 0.01 : 0.03))
        })
        onIntroDone(() => entrance.play())
        onIntroSkip(() => entrance.progress(1))
    }

    /* ---------- Modal ---------- */

    const $modal = document.querySelector("[data-project-modal]")
    if (!$modal) throw new Error("project dialog missing")

    const $media = $modal.querySelector("[data-modal-media]")
    const $number = $modal.querySelector("[data-modal-number]")
    const $type = $modal.querySelector("[data-modal-type]")
    const $title = $modal.querySelector("[data-modal-title]")
    const $description = $modal.querySelector("[data-modal-description]")
    const $technologies = $modal.querySelector("[data-modal-technologies]")
    const $github = $modal.querySelector("[data-modal-github]")
    const $demo = $modal.querySelector("[data-modal-demo]")
    const $demoLabel = $modal.querySelector("[data-modal-demo-label]")
    const $private = $modal.querySelector("[data-modal-private]")

    const modal = createModal($modal, {
        onClose: () => $media.querySelector("video")?.pause(),
    })

    function renderMedia(project) {
        $media.style.background = project.bg
        $media.style.color = project.fg

        if (project.video) {
            const video = document.createElement("video")
            Object.assign(video, {
                src: project.video,
                poster: project.poster ?? "",
                muted: true,
                loop: true,
                playsInline: true,
                controls: true,
                autoplay: !reduced,
                preload: "metadata",
            })
            video.setAttribute("aria-label", `Video demo de ${project.title}`)
            video.className = "relative h-auto max-h-[min(60dvh,480px)] w-full max-w-[260px] rounded-[1.25rem] border-[5px] border-[#1d1530] object-contain shadow-xl"
            $media.replaceChildren(video)
            return
        }

        const number = document.createElement("span")
        number.setAttribute("aria-hidden", "true")
        number.className = "font-script text-[8rem] leading-none opacity-[0.12] sm:text-[12rem] md:text-[16rem]"
        number.textContent = String(project.id).padStart(2, "0")

        const title = document.createElement("span")
        title.setAttribute("aria-hidden", "true")
        title.className = "absolute bottom-6 left-6 right-6 text-2xl font-semibold uppercase leading-[1.02] sm:text-3xl"
        title.textContent = project.details

        $media.replaceChildren(number, title)
    }

    function openProject(index) {
        const project = projects[index]
        if (!project) return

        renderMedia(project)
        $number.textContent = `${String(project.id).padStart(2, "0")}.`
        $type.textContent = project.type
        $title.textContent = project.title
        $description.textContent = project.description
        $technologies.replaceChildren(
            ...project.technologies.map((tech) => {
                const li = document.createElement("li")
                li.className = "chip text-sm"
                li.textContent = tech
                return li
            })
        )

        $github.hidden = !project.github
        $github.href = project.github || "#"
        $github.setAttribute("aria-label", `Código de ${project.title} en GitHub (se abre en una pestaña nueva)`)
        $private.hidden = Boolean(project.github)

        const isVideo = project.demo.endsWith(".mp4") || /youtu/.test(project.demo)
        $demoLabel.textContent = isVideo ? "Ver video" : "Ver sitio"
        $demo.hidden = !project.demo
        $demo.href = project.demo || "#"
        $demo.setAttribute("aria-label", `${$demoLabel.textContent} de ${project.title} (se abre en una pestaña nueva)`)

        modal.open()
    }

    document.querySelectorAll("[data-project-open]").forEach((button) => {
        button.addEventListener("click", (event) => {
            event.stopPropagation()
            openProject(Number(button.dataset.projectOpen))
        })
    })

    // Every handler is in place: the carousel takes over from the in-flow fallback
    $section.dataset.ready = ""
    $section.querySelectorAll("[data-js-only]").forEach((el) => (el.hidden = false))
    $section.querySelectorAll("[data-nojs-only]").forEach((el) => (el.hidden = true))
}

export default projectAnimation
