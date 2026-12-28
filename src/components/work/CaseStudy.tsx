import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Quotes } from "@phosphor-icons/react/ssr";
import { Fill } from "@/components/ui/Fill";
import { Reveal } from "@/components/ui/Reveal";
import { cardOf, getNextProject, getProject, type Block, type Project, type Section, type Shot, type WalkStep } from "@/lib/projects";
import { projectHref } from "@/lib/links";
import { FitImage } from "@/components/ui/FitImage";
import { CaseClip } from "./CaseClip";
import { DubbixTiers } from "./DubbixTiers";
import { Hotspots } from "./Hotspots";
import { WorkDemo } from "./demos";
import { ParallaxFrame } from "@/components/ui/Parallax";
import { SiteBrowser } from "./SiteBrowser";
import { ProgressNav } from "./ProgressNav";
import { ThemeSweep } from "./ThemeSweep";
import { VoiceBridgeDemo } from "./VoiceBridgeDemo";

export function CaseStudy({ project: p }: { project: Project }) {
  const light = p.onColor === "light";
  const next = getNextProject(p.slug);
  const parent = p.parent ? getProject(p.parent) : undefined;
  // The opening story comes first, then the detailed sections with their screens
  const storySections: Section[] = (p.story?.parts ?? []).map((part, i) => ({
    id: `story-${i + 1}`,
    nav: part.nav,
    title: part.title,
    blocks: [
      { kind: "text", body: part.body },
      ...(part.links ? [{ kind: "links" as const, items: part.links }] : []),
    ],
  }));
  const sections = [...storySections, ...p.sections];

  const coverFrame = (
    <ParallaxFrame depth={10} className="relative aspect-[16/10] rounded-xl sm:rounded-lg">
      <FitImage src={p.cover.src} alt={p.cover.alt} focus={p.cover.focus} priority sizes="(min-width: 1152px) 1120px, 100vw" />
    </ParallaxFrame>
  );

  return (
    <article className="mx-auto max-w-6xl px-6 pt-24 pb-24">
      {parent ? (
        <Link
          href={projectHref(parent.slug)}
          className="body-5 inline-flex min-h-11 items-center gap-2 rounded-full text-muted transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-fg"
        >
          <ArrowLeft size={16} aria-hidden />
          {parent.name} overview
        </Link>
      ) : (
        <Link
          href="/work"
          className="body-5 inline-flex min-h-11 items-center gap-2 rounded-full text-muted transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-fg"
        >
          <ArrowLeft size={16} aria-hidden />
          All projects
        </Link>
      )}

      {/* Shared element: the hero card morphs into this band */}
      <ViewTransition name={`project-${p.slug}`} share="morph" default="none">
        <header
          className="mt-4 rounded-3xl p-3 sm:p-4"
          style={{ backgroundColor: p.color, color: light ? "#FFFFFF" : "#000000" }}
        >
          <div className="px-3 pt-6 pb-8 sm:px-6 sm:pt-10">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <p className="body-5">
                {p.story?.line ?? [parent && `Part of ${parent.name}`, p.discipline, p.years].filter(Boolean).join(" · ")}
              </p>
              {p.status && (
                <span className="caption-4 inline-flex items-center gap-1.5 rounded-full border border-current px-2 py-0.5">
                  <span aria-hidden className="size-1.5 rounded-full bg-current" />
                  <span className="sr-only">Status: </span>
                  {p.status}
                </span>
              )}
            </div>
            {p.guided && p.story?.headline ? (
              <>
                <h1 className="heading-4 sm:heading-3 lg:heading-2 mt-3 max-w-[900px] text-balance">{p.story.headline}</h1>
                <p className="body-3 sm:title-2 mt-4 max-w-[680px]">{p.story.lead}</p>
              </>
            ) : (
              <>
                <h1 className="heading-3 sm:heading-2 lg:heading-1 mt-3">{p.name}</h1>
                <p className="body-3 sm:title-2 mt-4 max-w-[680px]">{p.story?.title ?? p.subtitle}</p>
              </>
            )}
          </div>
          {p.browse && p.link ? (
            <SiteBrowser page={p.browse.page} domain={p.browse.domain} href={p.link.href} cover={p.cover.src}>
              {coverFrame}
            </SiteBrowser>
          ) : (
            coverFrame
          )}
        </header>
      </ViewTransition>

      {p.guided && <Decisions sections={sections} />}

      {!p.guided && <Facts project={p} />}

      {/* At a glance: the whole story in ten seconds */}
      {!p.guided && (
        <section aria-labelledby="glance-title" className="mt-12 rounded-3xl border border-surface-3 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="glance-title" className="title-2">
              At a glance
            </h2>
            {p.status && (
              <span className="caption-4 inline-flex items-center gap-1 rounded-full border border-surface-3 px-2 py-0.5">
                <span aria-hidden className="size-1.5 rounded-full bg-white" />
                {p.status}
              </span>
            )}
            <ul className="flex flex-wrap gap-2 sm:ml-auto" aria-label="Platforms">
              {p.platforms.map((pl) => (
                <li key={pl} className="caption-4 rounded-full bg-surface-3 px-2 py-1">
                  {pl}
                </li>
              ))}
            </ul>
          </div>
          {p.story ? (
            <div className="mt-6 max-w-[680px] space-y-4">
              {p.story.intro.map((t, i) => (
                <p key={i} className={i === 0 ? "body-3 sm:title-2 text-fg" : "body-3 text-muted"}>
                  {t}
                </p>
              ))}
            </div>
          ) : (
          <dl className="mt-6 grid gap-6 md:grid-cols-3">
            {[
              { k: "The problem", v: p.glance.problem },
              { k: "What I did", v: p.glance.did },
              { k: "The outcome", v: p.glance.outcome },
            ].map((g) => (
              <div key={g.k}>
                <dt className="caption-1 text-muted">{g.k}</dt>
                <dd className="body-3 mt-2">{g.v}</dd>
              </div>
            ))}
          </dl>
          )}
        </section>
      )}

      <div className="mt-24 grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[180px_minmax(0,1fr)] lg:gap-16">
        <ProgressNav sections={sections.map((s) => ({ id: s.id, label: s.nav }))} color={p.color} />

        <div className={`min-w-0 ${p.guided ? "space-y-24 sm:space-y-40" : "space-y-16 sm:space-y-24"}`}>
          {sections.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="focus-visible:outline-none">
              <Reveal>
                {s.kicker && <p className="body-5 mb-3 text-muted">{s.kicker}</p>}
                <h2 id={`${s.id}-title`} className="heading-4 sm:heading-3">
                  {s.title}
                </h2>
              </Reveal>
              <div className="mt-8 space-y-12">
                {s.blocks.map((b, i) => (
                  <Reveal key={i}>
                    <BlockView block={b} project={p} />
                  </Reveal>
                ))}
              </div>
            </section>
          ))}

          {p.link && (
            <Reveal>
              <a
                href={p.link.href}
                target="_blank"
                rel="noreferrer"
                className="title-3 inline-flex min-h-11 items-center gap-2 rounded-full border border-surface-3 px-4 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-3"
              >
                Visit {p.link.label}
                <ArrowUpRight size={16} aria-hidden />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </Reveal>
          )}
        </div>
      </div>

      <Reveal className="mt-24">
        <Link
          href={`/work/${next.slug}`}
          data-cursor="View"
          className="group m-lift flex items-center justify-between gap-6 rounded-3xl border border-surface-3 bg-surface-1 p-6 hover:bg-surface-2 sm:p-10"
        >
          <div className="min-w-0">
            <p className="body-5 text-muted">Next project</p>
            <p className="heading-4 sm:heading-2 mt-2 flex items-center gap-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[3px]">
              <span aria-hidden className="size-4 shrink-0 rounded-full" style={{ backgroundColor: next.color }} />
              {next.name}
            </p>
            <p className="body-6 mt-2 text-muted">{cardOf(next).title}</p>
          </div>
          <span
            aria-hidden
            className="inline-flex size-14 shrink-0 items-center justify-center rounded-full bg-white text-black transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
          >
            <ArrowRight size={22} />
          </span>
        </Link>
      </Reveal>
    </article>
  );
}

/* ------------------------------------------------------------------ */

/** The decisions in this case study, one tap away for a reader who is short on time */
function Decisions({ sections }: { sections: Section[] }) {
  const items = sections.filter((s) => s.kicker?.startsWith("Decision"));
  if (items.length < 2) return null;
  return (
    <nav aria-label="Decisions in this case study" className="mt-3">
      <ol className={`grid gap-3 ${items.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
        {items.map((s, i) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              className="group m-lift flex h-full min-h-11 items-start justify-between gap-4 rounded-2xl border border-surface-3 p-4 hover:bg-surface-1"
            >
              <span>
                <span className="caption-2 block text-muted">Decision {i + 1}</span>
                <span className="title-4 mt-1 block">{s.title}</span>
              </span>
              <ArrowDown size={16} aria-hidden className="mt-0.5 shrink-0 text-muted transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-1" />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Role, scope and the other short facts, one card each */
function Facts({ project: p }: { project: Project }) {
  return (
    <dl className={p.guided ? "grid gap-3 sm:grid-cols-2" : "mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4"}>
      {p.meta.map((m) => (
        <div key={m.label} className="rounded-2xl border border-surface-3 p-4">
          <dt className="caption-2 text-muted">{m.label}</dt>
          <dd className="body-5 mt-1">
            <Fill text={m.value} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** What the person wants at this step, then what the screen does about it */
function StepTitle({ step: s }: { step: WalkStep }) {
  return (
    <>
      <p className="body-3 text-muted">{s.thought}</p>
      <h3 className="heading-6 sm:heading-5 mt-2">{s.title}</h3>
    </>
  );
}

/** The number that ties a note to its spot on the screen */
function Pin({ n, over = false }: { n: number; over?: boolean }) {
  return (
    <span
      aria-hidden
      className={`caption-3 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-white text-black ${over ? "shadow-[0_4px_12px_rgba(0,0,0,0.4)]" : ""}`}
      // On a dark screen the pin stays white in both themes
      style={over ? { backgroundColor: "#FFFFFF", color: "#000000", border: "1px solid rgba(0,0,0,0.25)" } : undefined}
    >
      {n}
    </span>
  );
}

function BlockView({ block: b, project: p }: { block: Block; project: Project }) {
  switch (b.kind) {
    case "text":
      return (
        <div className="max-w-[680px] space-y-4">
          {b.body.map((t, i) => (
            <p key={i} className={i === 0 ? "body-3 sm:title-2 text-fg" : "body-3 text-muted"}>
              <Fill text={t} />
            </p>
          ))}
        </div>
      );

    case "items":
      return (
        <div>
          {b.title && <h3 className="heading-6 mb-6">{b.title}</h3>}
          <ul
            className={`grid gap-3 sm:grid-cols-2 ${b.columns === 3 ? "xl:grid-cols-3" : ""}`}
          >
            {b.items.map((it) => (
              <li key={it.title} className="rounded-3xl border border-surface-3 bg-surface-1 p-6">
                <h4 className="title-2">{it.title}</h4>
                <p className="body-6 mt-2 text-muted">{it.body}</p>
              </li>
            ))}
          </ul>
        </div>
      );

    case "steps":
      return (
        <div>
          {b.title && <h3 className="heading-6 mb-6">{b.title}</h3>}
          <ol className="space-y-3">
            {b.items.map((it, i) => (
              <li key={it.title} className="flex gap-4 rounded-3xl border border-surface-3 p-6 sm:gap-6">
                <span
                  aria-hidden
                  className="title-3 inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-black tabular-nums"
                >
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <h4 className="title-2">
                    <span className="sr-only">Step {i + 1}: </span>
                    {it.title}
                  </h4>
                  <p className="body-3 mt-1 max-w-[680px] text-muted">{it.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      );

    case "list":
      return (
        <div className="max-w-[680px]">
          {b.title && <h3 className="heading-6 mb-4">{b.title}</h3>}
          <ul className="space-y-3">
            {b.items.map((t) => (
              <li key={t} className="body-3 flex gap-3 text-muted">
                <span aria-hidden className="mt-2 size-2 shrink-0 rounded-full bg-white" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      );

    case "quotes":
      return (
        <div>
          {b.title && <h3 className="heading-6 mb-6">{b.title}</h3>}
          <ul className="grid gap-3 md:grid-cols-3">
            {b.items.map((q) => (
              <li key={q}>
                <figure className="flex h-full flex-col rounded-3xl border border-surface-3 p-6">
                  <Quotes size={24} weight="fill" aria-hidden />
                  <blockquote className="title-2 mt-4">{q}</blockquote>
                  <figcaption className="caption-2 mt-auto pt-6 text-muted">{p.name} client</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      );

    case "testimonial":
      return (
        <figure className="rounded-3xl border border-surface-3 bg-surface-1 p-6 sm:p-10">
          <Quotes size={32} weight="fill" aria-hidden />
          <blockquote className="mt-4 max-w-[680px] space-y-4">
            <p className="heading-6 sm:heading-5 text-pretty">{b.lead}</p>
            {b.rest && <p className="body-3 text-muted">{b.rest}</p>}
          </blockquote>
          <figcaption className="mt-6 border-t border-surface-3 pt-4">
            <p className="title-3">{b.name}</p>
            <p className="caption-2 text-muted">{b.role}</p>
          </figcaption>
        </figure>
      );

    case "shot":
      if (b.shot.notes?.length)
        return (
          <figure>
            <div className="relative">
              <div className={b.shot.device ? "" : "overflow-hidden rounded-3xl bg-surface-1"}>
                <Image
                  src={b.shot.src}
                  alt={b.shot.alt}
                  placeholder={b.shot.device ? "empty" : "blur"}
                  sizes="(min-width: 1152px) 880px, 100vw"
                  className="h-auto w-full"
                />
              </div>
              <Hotspots notes={b.shot.notes} color={p.color === "#F2F2F2" ? "#FFFFFF" : p.color} />
            </div>
            {b.shot.caption && <p className="caption-2 mt-3 text-muted">{b.shot.caption}</p>}
            <figcaption className="caption-2 mt-3 flex items-center gap-2 text-muted">
              <span aria-hidden className="caption-3 inline-flex size-5 items-center justify-center rounded-full bg-white text-black">
                1
              </span>
              Select a marker to see the decision behind it.
            </figcaption>
          </figure>
        );
      if (b.shot.natural || b.shot.device)
        return (
          <figure>
            {/* A guided page shows close-ups of light screens, which need an edge in the light theme */}
            <div className={b.shot.device ? "" : `overflow-hidden rounded-3xl bg-surface-1 ${p.guided ? "border border-surface-3" : ""}`}>
              <Image
                src={b.shot.src}
                alt={b.shot.alt}
                placeholder={b.shot.device ? "empty" : "blur"}
                sizes="(min-width: 1152px) 880px, 100vw"
                className="h-auto w-full"
              />
            </div>
            {b.shot.caption && <figcaption className="caption-2 mt-3 text-muted">{b.shot.caption}</figcaption>}
          </figure>
        );
      return (
        <figure>
          {/* The frame takes the picture's own shape, so nothing is trimmed to fit it */}
          <DriftShot
            shot={b.shot}
            depth={6}
            sizes="(min-width: 1152px) 880px, 100vw"
            className="rounded-3xl"
            ratio={b.shot.src.width / b.shot.src.height}
          />
          {b.shot.caption && <figcaption className="caption-2 mt-3 text-muted">{b.shot.caption}</figcaption>}
        </figure>
      );

    case "themes":
      return <ThemeSweep light={b.light} dark={b.dark} caption={b.caption} />;

    case "pair":
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          {b.shots.map((s) => (
            <figure key={s.alt}>
              <DriftShot shot={s} depth={6} sizes="(min-width: 1152px) 440px, (min-width: 640px) 50vw, 100vw" className="rounded-3xl" ratio={4 / 3} />
            </figure>
          ))}
        </div>
      );

    case "gallery":
      return (
        <div className={`grid gap-3 ${b.shots.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
          {b.shots.map((s) => (
            <figure key={s.alt} className="overflow-hidden rounded-3xl bg-surface-1">
              {/* A phone mockup keeps its own shape with room around it, instead of filling the card */}
              <div className={s.device ? "mx-auto max-w-[300px] px-4 pt-6 pb-2" : ""}>
                <Image
                  src={s.src}
                  alt={s.alt}
                  placeholder={s.device ? "empty" : "blur"}
                  sizes="(min-width: 1152px) 290px, (min-width: 640px) 33vw, 100vw"
                  className="h-auto w-full"
                />
              </div>
              {s.caption && <figcaption className="caption-2 p-4 text-muted">{s.caption}</figcaption>}
            </figure>
          ))}
        </div>
      );

    case "facts":
      return <Facts project={p} />;

    case "walk":
      return (
        <div>
          <ol className="space-y-16 sm:space-y-24">
            {b.steps.map((s) => (
              <li key={s.title} className={b.wide ? "" : "grid items-center gap-8 sm:grid-cols-2 sm:gap-12"}>
                {/* A laptop screen needs the full width, so its step title comes first and its notes go below */}
                {b.wide && <StepTitle step={s} />}
                <div className={b.wide ? "relative mt-6" : "relative mx-auto w-full max-w-[320px]"}>
                  <Image
                    src={s.shot.src}
                    alt={s.shot.alt}
                    placeholder={s.shot.device ? "empty" : "blur"}
                    sizes={b.wide ? "(min-width: 1152px) 880px, 100vw" : "320px"}
                    className={`h-auto w-full ${s.shot.device ? "" : `border border-surface-3 ${b.wide ? "rounded-2xl sm:rounded-3xl" : "rounded-3xl"}`}`}
                  />
                  {s.shot.notes.map((n, i) => (
                    <span key={n.title} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${n.x}%`, top: `${n.y}%` }}>
                      <Pin n={i + 1} over />
                    </span>
                  ))}
                </div>
                <div>
                  {!b.wide && <StepTitle step={s} />}
                  <ol className={b.wide ? "mt-6 grid gap-6 sm:grid-cols-2" : "mt-6 space-y-4"}>
                    {s.shot.notes.map((n, i) => (
                      <li key={n.title} className="flex gap-3">
                        <Pin n={i + 1} />
                        <div>
                          <p className="title-3">{n.title}</p>
                          <p className="body-6 mt-1 text-muted">{n.body}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </li>
            ))}
          </ol>
          {b.caption && <p className="caption-2 mt-8 text-muted">{b.caption}</p>}
        </div>
      );

    case "demo":
      return <WorkDemo name={b.name} />;

    case "swatches":
      return (
        <div>
          <h3 className="heading-6 mb-6">Palette</h3>
          <ul className="grid grid-cols-3 gap-3">
            {b.items.map((s) => (
              <li key={s.hex} className="rounded-3xl border border-surface-3 p-2">
                <span aria-hidden className="block aspect-square rounded-2xl sm:aspect-[4/3]" style={{ backgroundColor: s.hex }} />
                <p className="title-4 mt-3 px-2">{s.name}</p>
                <p className="caption-2 px-2 pb-2 text-muted">{s.hex}</p>
              </li>
            ))}
          </ul>
        </div>
      );

    case "tiers":
      return <DubbixTiers color={p.color} />;

    case "clip":
      return <CaseClip clip={b.clip} />;

    case "voicebridge":
      return <VoiceBridgeDemo />;

    case "links":
      return (
        <ul className="flex flex-wrap gap-2">
          {b.items.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="button-md group m-press inline-flex min-h-11 items-center gap-2 rounded-full border border-surface-3 px-4 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-3"
              >
                {l.label}
                <ArrowRight size={16} aria-hidden className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>
      );

    case "related":
      return (
        <ul className="grid gap-3 md:grid-cols-3">
          {b.slugs.map((slug) => {
            const r = getProject(slug);
            if (!r) return null;
            return (
              <li key={slug}>
                <Link
                  href={projectHref(r.slug)}
                  data-cursor="View"
                  className="group m-lift flex h-full flex-col overflow-hidden rounded-3xl border border-surface-3 bg-surface-1 hover:bg-surface-2"
                >
                  <span className="relative block aspect-[16/10] overflow-hidden">
                    <FitImage
                      src={r.cover.src}
                      alt=""
                      sizes="(min-width: 1152px) 290px, (min-width: 768px) 33vw, 100vw"
                      className="transition-transform duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03]"
                    />
                  </span>
                  <span className="flex flex-1 flex-col p-5">
                    <span className="title-2 flex items-center justify-between gap-3">
                      {r.name}
                      <ArrowRight size={18} aria-hidden className="shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1" />
                    </span>
                    <span className="caption-2 mt-1 text-muted">{r.discipline}</span>
                    <span className="body-6 mt-3 text-muted">{cardOf(r).title}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      );
  }
}

/**
 * A screen that drifts inside its frame. Diagrams never come through here,
 * and a phone or a picture marked whole stays still, since the drift would
 * trim its edges.
 */
function DriftShot({ shot, sizes, depth, className, ratio }: { shot: Shot; sizes: string; depth: number; className: string; ratio: number }) {
  const { src, alt } = shot;
  const box = `relative overflow-hidden bg-surface-1 ${className}`;
  const image = <FitImage src={src} alt={alt} sizes={sizes} />;
  return (
    <div className={box} style={{ aspectRatio: ratio }}>
      {shot.whole || src.height > src.width ? (
        image
      ) : (
        <ParallaxFrame depth={depth} className="size-full">
          {image}
        </ParallaxFrame>
      )}
    </div>
  );
}
