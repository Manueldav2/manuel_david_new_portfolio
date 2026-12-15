"use client"

import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import dynamic from "next/dynamic"
import type { CSSProperties } from "react"
import { useCallback, useEffect, useRef, useState } from "react"

import { profile, projects, work } from "@/lib/content"
import styles from "./hero-field.module.css"

gsap.registerPlugin(useGSAP)

/**
 * /1 — THE CONTEXT FIELD
 *
 * His life as a drifting field of words, fixed behind the whole page like
 * the layer he builds for a living. The typography below is plain DOM inside
 * the first HTML response, so the page is readable and selectable well
 * before three.js has finished downloading; the field is imported
 * client-side only underneath it.
 *
 * The hero is ONE typographic unit, not corner furniture: name and role,
 * the claim, what the field is, and the ways to reach him, stacked in a
 * tight column that sits left of centre as the gravitational mass the
 * field orbits. Everything else on screen is the field itself.
 *
 * Resting on any word (hover, focus, or a tap on touch) opens a compact
 * story card anchored right beside it; the card, its timers, and its
 * placement all live inside ContextField.
 */
const ContextField = dynamic(() => import("./ContextField"), { ssr: false })

import type { FieldVariant } from "./ContextField"

/**
 * The colophon tells the truth per identity. Everything else in the copy is
 * identical across the variants; only the type wearing it changes.
 */
const COLOPHON: Record<FieldVariant, string> = {
  base: "Set in Fraunces, Newsreader and IBM Plex Sans",
  serif: "Set in Fraunces, Newsreader and IBM Plex Sans",
  grotesk: "Set in Bricolage Grotesque and Instrument Sans",
  mono: "Set in Newsreader and IBM Plex Mono",
  paper: "Set in Fraunces, Newsreader and IBM Plex Sans, on heavy stock",
  configure: "Set in Inter and IBM Plex Mono",
}

const links = [
  { label: profile.email, href: `mailto:${profile.email}` },
  { label: "github.com/Manueldav2", href: profile.github },
  { label: profile.xHandle, href: profile.x },
]

const contact = [
  { label: profile.email, href: `mailto:${profile.email}` },
  { label: "Book a call", href: profile.calendar },
  { label: "github.com/Manueldav2", href: profile.github },
  { label: "LinkedIn", href: profile.linkedin },
  { label: profile.xHandle, href: profile.x },
]

/** Stagger budget: 420ms of delay, well inside the 500ms ceiling. */
const at = (ms: number) => ({ "--hf-delay": `${ms}ms` }) as CSSProperties

/** Straight apostrophes in the content file, curly ones on the page. */
const typo = (s: string) => s.replace(/'/g, "’")

const host = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/$/, "")

const byCompany = (name: string) => work.find((w) => w.company === name)

/**
 * The personal plates. Five photographs in hairline frames, uncaptioned:
 * the picture is the point, the alt text carries the description. Each one
 * sits beside the prose it belongs to, never in a gallery. The portraits
 * are EXIF-rotated (stored landscape, displayed upright), so width/height
 * here are the DISPLAYED dimensions the browser resolves them to.
 * Fig numbers belong to the project plates alone (01 to 05).
 */
type Photo = {
  src: string
  alt: string
  width: number
  height: number
}

const PHOTOS = {
  beach: {
    src: "/photos/beach.jpg",
    alt: "Manuel walking barefoot on a beach at sunset, hands in his pockets, smiling",
    width: 1050,
    height: 1400,
  },
  antler: {
    src: "/photos/antler.jpg",
    alt: "Manuel standing in front of the Antler wall in San Francisco",
    width: 1050,
    height: 1400,
  },
  openai: {
    src: "/photos/openai.jpg",
    alt: "Manuel in front of a giant screen reading OpenAI Voice Hack Night",
    width: 1400,
    height: 1050,
  },
  buildDay: {
    src: "/photos/claude-build-day.jpg",
    alt: "Manuel on stage in front of the Claude Build Day screen, June 13, San Francisco",
    width: 1050,
    height: 1400,
  },
  optimus: {
    src: "/photos/optimus.jpg",
    alt: "Manuel grinning next to Tesla’s Optimus humanoid robot in a showroom",
    width: 1050,
    height: 1400,
  },
} satisfies Record<string, Photo>

const PLATE_FIG_BASE = 1

/**
 * A personal photograph that answers the hand. Fine pointers get a quiet
 * 3D tilt toward the cursor with a small lift and a warmed hairline;
 * touch gets a springy press. Reduced motion gets a still photograph.
 * Transforms and border-color only, all inside gsap.matchMedia so every
 * mode cleans up after itself.
 */
function PhotoFigure({ photo, className }: { photo: Photo; className?: string }) {
  const frameRef = useRef<HTMLElement | null>(null)

  useGSAP(
    () => {
      const frame = frameRef.current
      const img = frame?.querySelector("img")
      if (!frame || !img) return

      const mm = gsap.matchMedia()

      // Fine pointers: the plate leans toward the cursor and lifts a
      // touch off the page. quickTo keeps the tracking cheap; leaving
      // eases everything home a beat slower than it arrived.
      mm.add(
        "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
        () => {
          gsap.set(img, { transformPerspective: 700, transformOrigin: "50% 50%" })
          const rotX = gsap.quickTo(img, "rotationX", {
            duration: 0.4,
            ease: "power3.out",
          })
          const rotY = gsap.quickTo(img, "rotationY", {
            duration: 0.4,
            ease: "power3.out",
          })

          const onEnter = () => {
            frame.dataset.lit = "true"
            gsap.to(img, {
              scale: 1.02,
              duration: 0.35,
              ease: "power2.out",
              overwrite: "auto",
            })
          }
          const onMove = (e: PointerEvent) => {
            const r = frame.getBoundingClientRect()
            rotY(((e.clientX - r.left) / r.width - 0.5) * 7)
            rotX(((e.clientY - r.top) / r.height - 0.5) * -6)
          }
          const onLeave = () => {
            delete frame.dataset.lit
            rotX(0)
            rotY(0)
            gsap.to(img, {
              scale: 1,
              duration: 0.55,
              ease: "power3.out",
              overwrite: "auto",
            })
          }

          frame.addEventListener("pointerenter", onEnter)
          frame.addEventListener("pointermove", onMove)
          frame.addEventListener("pointerleave", onLeave)
          return () => {
            frame.removeEventListener("pointerenter", onEnter)
            frame.removeEventListener("pointermove", onMove)
            frame.removeEventListener("pointerleave", onLeave)
          }
        },
      )

      // Touch: a tap presses the photograph in and springs it back, so
      // touching it does something even though there is no cursor to lean
      // toward. Listening only; scrolling is never intercepted.
      mm.add("(hover: none) and (prefers-reduced-motion: no-preference)", () => {
        const onDown = () => {
          gsap
            .timeline({ defaults: { overwrite: "auto" } })
            .to(img, { scale: 0.96, duration: 0.1, ease: "power2.out" })
            .to(img, { scale: 1, duration: 0.55, ease: "back.out(2.4)" })
        }
        frame.addEventListener("pointerdown", onDown)
        return () => frame.removeEventListener("pointerdown", onDown)
      })
    },
    { scope: frameRef },
  )

  return (
    <figure ref={frameRef} className={`${styles.photoFigure} ${className ?? ""}`}>
      <img
        className={styles.plateImg}
        src={photo.src}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        loading="lazy"
        decoding="async"
      />
    </figure>
  )
}

/**
 * Person first: the roles read as one continuous story. Configure and Nouvo
 * run their full arcs. Paradigm renders only its vision paragraph: paragraph
 * 0 (the 200-dollar email batch, the break-fast loop) is told in the field's
 * hover cards instead, and paragraph 2 retells the leap and the context wall
 * that About and Configure already carry. Nothing on the page twice.
 *
 * Each work chapter carries exactly one photograph in its rail, under the
 * meta: Build Day for Configure (he builds with Claude daily, and that is
 * the stage it started on), Antler for the Paradigm founder era, and the
 * OpenAI voice night for Nouvo, the era of demoing AI to real clients.
 */
const ROLES: {
  company: string
  lead: boolean
  paragraphs: number[] | "all"
  railPhoto?: keyof typeof PHOTOS
}[] = [
  { company: "Configure", lead: true, paragraphs: [0, 1], railPhoto: "buildDay" },
  { company: "Paradigm", lead: false, paragraphs: [1], railPhoto: "antler" },
  { company: "Nouvo", lead: false, paragraphs: "all", railPhoto: "openai" },
]

/**
 * The featured five: live, working surfaces only, each shown as a plate with
 * a real screenshot. Everything else stays on GitHub (and gets one quiet
 * line, not a slot).
 */
const FEATURED_PROJECTS = [
  "paradigm",
  "nouvo-clients",
  "ultron",
  "gideon",
  "launch-control",
]

const featuredProjects = FEATURED_PROJECTS.map((slug) =>
  projects.find((p) => p.slug === slug),
).filter((p): p is (typeof projects)[number] => Boolean(p))

export function HeroField({
  className,
  variant = "base",
}: {
  className?: string
  /**
   * Type identity. The routes /1, /2, /3 mount the same page with a
   * different identity; the mechanics, copy and structure are shared, and
   * the CSS keys everything visual off data-variant on the root.
   */
  variant?: FieldVariant
}) {
  const layerRef = useRef<HTMLDivElement | null>(null)
  // The story card portals here: a mount above the page content, still
  // inside .root so the palette and font variables reach it. The field
  // itself lives in the fixed backdrop, whose stacking context could never
  // lift a card over the hero type.
  const cardMountRef = useRef<HTMLDivElement | null>(null)
  const [verb, setVerb] = useState<"hover" | "tap">("hover")

  useEffect(() => {
    if (window.matchMedia("(hover: none)").matches) setVerb("tap")
  }, [])

  // Deliberately not React state: flipping state here would re-render the
  // component that owns the canvas.
  const handleReady = useCallback(() => {
    requestAnimationFrame(() => {
      if (layerRef.current) layerRef.current.dataset.ready = "true"
    })
  }, [])

  return (
    <div className={`${styles.root} ${className ?? ""}`} data-variant={variant}>
      <div className={styles.backdrop}>
        <div className={styles.vignette} />
        <div ref={layerRef} className={styles.canvasLayer} data-ready="false">
          <ContextField
            className={styles.canvasHost}
            onReady={handleReady}
            cardMount={cardMountRef}
            variant={variant}
          />
        </div>
        <div className={styles.grain} />
      </div>

      <div className={styles.content}>
        <section className={styles.hero}>
          <div className={styles.frame}>
            {/* One column, FIVE keep-outs: each line of the hero guards its
                own box instead of the block guarding one big rectangle, so
                the field can tuck into the rag of the type and the whole
                viewport reads as one composed space. Nothing covers a glyph. */}
            <div className={styles.block}>
              <header
                className={`${styles.kicker} ${styles.reveal}`}
                style={at(0)}
                data-hf-keepout
              >
                <h1 className={styles.kickerName}>{profile.name}</h1>
                <p className={styles.kickerRole}>
                  Chief Technology Officer at{" "}
                  <a
                    className={styles.inlineLink}
                    href={profile.companyUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Configure
                  </a>
                  , <span className={styles.kickerCity}>San Francisco</span>
                </p>
              </header>

              <p
                className={`${styles.headline} ${styles.reveal}`}
                style={at(90)}
                data-hf-keepout
              >
                I moved to San Francisco <em>and went all in.</em>
              </p>

              <p
                className={`${styles.deck} ${styles.reveal}`}
                style={at(210)}
                data-hf-keepout
              >
                Founder of Paradigm and Nouvo before this. Every word out
                here is a real piece of that run.
              </p>

              <p
                className={`${styles.invite} ${styles.reveal}`}
                style={at(290)}
                data-hf-keepout
              >
                {verb === "tap" ? "Tap a word." : "Hover a word."}
              </p>

              <nav
                className={`${styles.heroLinks} ${styles.reveal}`}
                style={at(370)}
                aria-label="Elsewhere"
                data-hf-keepout
              >
                {links.map((link) => (
                  <a
                    key={link.href}
                    className={styles.link}
                    href={link.href}
                    target={link.href.startsWith("mailto:") ? undefined : "_blank"}
                    rel="noreferrer"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>
            </div>
          </div>
        </section>

        <main className={styles.reading}>
          {/* ------------------------------------------------------------ */}
          {/* Who he is                                                     */}
          {/* ------------------------------------------------------------ */}
          <section className={styles.chapter} aria-labelledby="mk-about">
            <h2 id="mk-about" className={styles.chapterLead}>
              Who I am, before what I do.
            </h2>
            <div className={styles.chapterBody}>
              {/* The margin figure: the warm photograph beside the personal
                  prose, in the rail column the grid already holds open. */}
              <PhotoFigure photo={PHOTOS.beach} className={styles.marginFigure} />
              <div className={styles.prose}>
                <p className={styles.lede}>{typo(profile.about[0])}</p>
                <p>{typo(profile.about[1])}</p>
                <p>{typo(profile.about[2])}</p>
              </div>
            </div>
          </section>

          {/* ------------------------------------------------------------ */}
          {/* The work                                                      */}
          {/* ------------------------------------------------------------ */}
          <section className={styles.chapter} aria-labelledby="mk-work">
            <h2 id="mk-work" className={styles.chapterLead}>
              The work runs in one line: a studio, then a company, then the
              wall that company kept hitting.
            </h2>

            {ROLES.map((role) => {
              const entry = byCompany(role.company)
              if (!entry) return null
              const paragraphs =
                role.paragraphs === "all"
                  ? (entry.story ?? [])
                  : role.paragraphs
                      .map((n) => entry.story?.[n])
                      .filter((p): p is string => Boolean(p))
              return (
                <article
                  key={entry.company}
                  className={styles.entry}
                  data-lead={role.lead ? "true" : undefined}
                >
                  <div className={styles.rail}>
                    <h3 className={styles.entryName}>{entry.company}</h3>
                    <p className={styles.railMeta}>
                      {typo(entry.role)}
                      <br />
                      {entry.dates}
                    </p>
                    {entry.url ? (
                      <a
                        className={styles.railLink}
                        href={entry.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {host(entry.url)}
                      </a>
                    ) : null}
                    {role.railPhoto ? (
                      <PhotoFigure
                        photo={PHOTOS[role.railPhoto]}
                        className={styles.railFigure}
                      />
                    ) : null}
                  </div>

                  <div className={styles.prose}>
                    <p className={styles.lede}>{typo(entry.blurb)}</p>
                    {paragraphs.map((para, n) => (
                      <p key={n}>{typo(para)}</p>
                    ))}
                  </div>
                </article>
              )
            })}
          </section>

          {/* ------------------------------------------------------------ */}
          {/* Selected projects                                             */}
          {/* ------------------------------------------------------------ */}
          <section className={styles.chapter} aria-labelledby="mk-projects">
            <h2 id="mk-projects" className={styles.chapterLead}>
              {profile.projectsTotalLabel} builds so far. These five are live
              right now; go see them.
            </h2>

            <ul className={styles.plates}>
              {featuredProjects.map((p, i) => {
                const href =
                  p.slug === "nouvo-clients" ? "https://nouvo.dev" : (p.url ?? p.github)
                const site = href ? host(href) : null
                return (
                  <li key={p.slug} className={styles.plate}>
                    <div className={styles.plateText}>
                      <p className={styles.plateYear}>{p.year}</p>
                      <h3 className={styles.plateName}>
                        {href ? (
                          <a href={href} target="_blank" rel="noreferrer">
                            {p.name}
                          </a>
                        ) : (
                          p.name
                        )}
                      </h3>
                      <p className={styles.plateBlurb}>
                        {typo(p.blurb)}
                        {p.clients ? (
                          <span className={styles.plateNote}>
                            {" "}
                            The full gallery lives at{" "}
                            <a
                              className={styles.plateNoteLink}
                              href="https://nouvo.dev"
                              target="_blank"
                              rel="noreferrer"
                            >
                              nouvo.dev
                            </a>
                            .
                          </span>
                        ) : null}
                      </p>
                    </div>

                    {p.shot ? (
                      <figure className={styles.plateFigure}>
                        <a
                          className={styles.plateShotLink}
                          href={href}
                          target="_blank"
                          rel="noreferrer"
                          tabIndex={-1}
                        >
                          <img
                            className={styles.plateImg}
                            src={p.shot}
                            alt={p.shotAlt ?? `Screenshot of ${p.name}`}
                            width={960}
                            height={600}
                            loading="lazy"
                            decoding="async"
                          />
                        </a>
                        <figcaption className={styles.plateCaption}>
                          <span>
                            fig. {String(i + PLATE_FIG_BASE).padStart(2, "0")}
                          </span>
                          {site ? <span>{site}</span> : null}
                        </figcaption>
                      </figure>
                    ) : null}
                  </li>
                )
              })}
            </ul>

            <p className={styles.platesFoot}>
              The other twenty-some, IDEX, Claude Classroom, the ATS Resume
              Optimizer and the rest, live on{" "}
              <a
                className={styles.plateNoteLink}
                href={profile.github}
                target="_blank"
                rel="noreferrer"
              >
                GitHub
              </a>
              .
            </p>
          </section>

          {/* ------------------------------------------------------------ */}
          {/* Close                                                         */}
          {/* ------------------------------------------------------------ */}
          <section className={styles.chapter} aria-labelledby="mk-close">
            <h2 id="mk-close" className={styles.chapterLead}>
              Where I think all of it is going.
            </h2>

            <div className={styles.close}>
              <div className={styles.prose}>
                <p className={styles.lede}>{typo(profile.about[4])}</p>
                {/* Him and a humanoid robot IS this section. */}
                <PhotoFigure photo={PHOTOS.optimus} className={styles.closeFigure} />
              </div>

              <aside className={styles.closeAside}>
                <p className={styles.closeNote}>
                  Open to the interesting version of this conversation.
                </p>
                <div className={styles.closeLinks}>
                  {contact.map((link) => (
                    <a
                      key={link.href}
                      className={styles.link}
                      href={link.href}
                      target={
                        link.href.startsWith("mailto:") ? undefined : "_blank"
                      }
                      rel="noreferrer"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              </aside>
            </div>

            <p className={styles.colophon}>
              <span>{profile.name}, San Francisco</span>
              <span>{COLOPHON[variant]}</span>
            </p>
          </section>
        </main>
      </div>

      {/* Story card mount; see cardMountRef above. */}
      <div ref={cardMountRef} />
    </div>
  )
}
