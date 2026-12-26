"use client";

import { createElement, useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Copy, Download, FileText, X } from "lucide-react";
import { AdCard } from "@/components/schemas/kit/AdCard";
import { WebPageCompare } from "@/components/schemas/kit/WebPage";
import { readerVisualElement, type ReaderVisualKind } from "@/components/schemas/registry";
import { animateAppElement } from "@/lib/ui/motion";
import { playAppSound } from "@/lib/ui/sound";
import { readerImageSource, readerMarkdownHref } from "./readerModel";
import { faisKey, loadFais, saveFais } from "./faisStorage";
import { ToolLogo } from "@/components/ToolLogo";
import { TOOL_LOGOS } from "@/lib/tools/registry";
import { getSkillBySlug } from "@/lib/skillsCatalog";
import { canDownloadSkill } from "@/app/skills/access";
import {
  parseBeforeAfterPairs,
  parseDirectiveOpening,
  parseFaisSteps,
  parseReaderDirective,
  splitExampleContent,
  type BeforeAfterPair,
} from "./readerRichMarkdown";
import styles from "./reader.module.css";

type ReaderSkillFile = { slug: string; title: string; description: string };

export type ReaderProseSection = {
  content: string;
  skillFiles?: readonly ReaderSkillFile[];
  userId?: string;
  chapterId?: string;
  tier?: string | null;
};

type MarkdownOptions = {
  allowedLocalPaths?: readonly string[];
  localBaseHref?: string;
  userId?: string;
  chapterId?: string;
  tier?: string | null;
};

function Command({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      void playAppSound("confirm");
      if (button.current) animateAppElement(button.current, [{ transform: "scale(.9)" }, { transform: "scale(1)" }], "rebond");
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      void playAppSound("error");
      if (button.current) animateAppElement(button.current, [
        { transform: "translateX(0)" },
        { transform: "translateX(-5px)" },
        { transform: "translateX(5px)" },
        { transform: "translateX(0)" },
      ], "vif");
    }
  };

  return <div className={styles.codeBlock}>
    <strong>Commande</strong>
    <span>{code}</span>
    <button ref={button} className={styles.iconButton} type="button" data-sfx="none" aria-label={copied ? "Commande copiée" : "Copier la commande"} onClick={() => void copy()}>{copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}</button>
  </div>;
}

function frenchQuotes(text: string) {
  return text.replace(/« +/g, "«\u00a0").replace(/ +»/g, "\u00a0»");
}

function inline(text: string, options: MarkdownOptions): ReactNode[] {
  const nodes: ReactNode[] = [];
  const tokens = /(!\[[^\]\n]*\]\([^\s)]+(?:\s+"[^"]*")?\)|\[[^\]\n]+\]\([^\s)]+\)|`[^`\n]+`|==[^=\n]+==|\*\*[^*\n]+\*\*|__[^_\n]+__|\*[^*\n]+\*|_[^_\n]+_)/g;
  let offset = 0;
  for (const match of text.matchAll(tokens)) {
    nodes.push(frenchQuotes(text.slice(offset, match.index)));
    const token = match[0];
    const image = token.match(/^!\[([^\]]*)\]\(([^\s)]+)(?:\s+"([^"]*)")?\)$/);
    const link = token.match(/^\[([^\]]+)\]\(([^\s)]+)\)$/);
    if (image) {
      const src = readerImageSource(image[2]);
      nodes.push(src ? <span className={styles.markdownImage} key={match.index}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={image[1]} title={image[3]} loading="lazy" />
      </span> : image[1]);
    } else if (link) {
      const href = readerMarkdownHref(link[2], options);
      nodes.push(href ? <a key={match.index} href={href} rel={href.startsWith("http") ? "noreferrer noopener" : undefined}>{inline(link[1], options)}</a> : link[1]);
    } else if (token.startsWith("`")) {
      const code = token.slice(1, -1);
      // Un nom d'outil connu s'écrit avec son logo 3D, pas comme du code (doc 07).
      nodes.push(TOOL_LOGOS[code] ? <span className="tlw" key={match.index}><ToolLogo name={code} />{code}</span> : <code key={match.index}>{code}</code>);
    } else if (token.startsWith("==")) {
      nodes.push(<mark className={styles.highlight} data-reader-highlight="true" key={match.index}>{inline(token.slice(2, -2), options)}</mark>);
    } else {
      const strong = token.startsWith("**") || token.startsWith("__");
      nodes.push(createElement(strong ? "strong" : "em", { key: match.index }, frenchQuotes(token.slice(strong ? 2 : 1, strong ? -2 : -1))));
    }
    offset = match.index! + token.length;
  }
  nodes.push(frenchQuotes(text.slice(offset)));
  return nodes;
}

function ReaderVisual({ kind, name }: { kind: ReaderVisualKind; name: string }) {
  const visual = readerVisualElement(kind, name);
  if (!visual) return null;
  return <div className={styles.richVisual} data-reader-visual={kind} data-reader-visual-name={name}>{visual}</div>;
}

function contextSubject(pair: BeforeAfterPair): string {
  const subject = pair.contextLabel?.split(" · ").slice(1).join(" · ").trim();
  if (!subject) return "Ton activité";
  return `${subject.charAt(0).toLocaleUpperCase("fr")}${subject.slice(1)}`;
}

function PairLabel({ after }: { after?: boolean }) {
  return <span className={after ? styles.afterLabel : styles.beforeLabel}>
    {after ? <Check aria-hidden="true" /> : <X aria-hidden="true" />}
    {after ? "Après" : "Avant"}
  </span>;
}

function SimpleComparison({ pair, children }: { pair: BeforeAfterPair; children: (text: string, after: boolean) => ReactNode }) {
  return <div className={styles.typedComparison}>
    <section className={styles.typedBefore}><PairLabel />{children(pair.before.text, false)}</section>
    <section className={styles.typedAfter}><PairLabel after />{children(pair.after.text, true)}</section>
  </div>;
}

function WebPair({ pair }: { pair: BeforeAfterPair }) {
  const subtitle = pair.context?.toLocaleLowerCase("fr").includes("sous-titre") ?? false;
  const subject = contextSubject(pair);
  const domain = subject
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-|-$/g, "")
    .toLocaleLowerCase("fr") || "atelier";
  const page = (text: string) => ({
    url: `${domain}.fr`,
    nav: subject,
    heading: subtitle ? subject : text,
    subtitle: subtitle ? text : "Une phrase simple précise la suite.",
    button: "Découvrir",
    imageLabel: subject,
  });
  return <div className={styles.typedKit}>
    <WebPageCompare
      title="Comparaison de page"
      description="Le même emplacement avant et après la réécriture."
      ariaLabel="Comparaison du titre de page avant et après"
      beforeTitle="Avant"
      afterTitle="Après"
      before={page(pair.before.text)}
      after={page(pair.after.text)}
    />
  </div>;
}

function AdPair({ pair }: { pair: BeforeAfterPair }) {
  const subject = contextSubject(pair);
  const ad = (text: string) => ({ account: subject, text, visual: `${subject} en situation`, action: "En savoir plus" });
  return <div className={styles.typedKit}>
    <AdCard
      title="Comparaison de publicité"
      description="La même publicité avant et après la réécriture."
      ariaLabel="Comparaison de la publicité avant et après"
      variant="social"
      beforeTitle="Avant"
      afterTitle="Après"
      before={ad(pair.before.text)}
      after={ad(pair.after.text)}
    />
  </div>;
}

function TypedPair({ pair, options }: { pair: BeforeAfterPair; options: MarkdownOptions }) {
  if (pair.kind === "web-page") return <WebPair pair={pair} />;
  if (pair.kind === "ad") return <AdPair pair={pair} />;
  if (pair.kind === "button") return <SimpleComparison pair={pair}>{(text, after) => <div className={styles.buttonPreview}><button className={after ? styles.afterButton : styles.beforeButton} type="button" tabIndex={-1}>{text}</button></div>}</SimpleComparison>;
  if (pair.kind === "email") {
    const subject = contextSubject(pair);
    return <SimpleComparison pair={pair}>{(text) => <div className={styles.emailPreview}>
      <span className={styles.emailAvatar}>{subject.charAt(0)}</span>
      <div><span>{subject}</span><strong>{text}</strong><small>Le début du message apparaît ici.</small></div>
      <time>09:41</time>
    </div>}</SimpleComparison>;
  }
  if (pair.kind === "message") {
    const subject = contextSubject(pair);
    return <SimpleComparison pair={pair}>{(text) => <div className={styles.messagePreview}>
      <header><span>{subject.charAt(0)}</span><strong>{subject}</strong></header>
      <div className={styles.messageBubble}>{inline(text, options)}<time>09:41</time></div>
    </div>}</SimpleComparison>;
  }
  if (pair.kind === "video") return <SimpleComparison pair={pair}>{(text) => <div className={styles.videoPreview}>
    <span className={styles.videoTop}><i /><i /><i /></span>
    <span className={styles.videoPerson} aria-hidden="true" />
    <strong>{inline(text, options)}</strong>
    <small>Vidéo courte</small>
  </div>}</SimpleComparison>;
  return <SimpleComparison pair={pair}>{(text) => <div className={styles.textPreview}>{inline(text, options)}</div>}</SimpleComparison>;
}

function BeforeAfterGallery({ content, options }: { content: string; options: MarkdownOptions }) {
  const pairs = parseBeforeAfterPairs(content);
  if (pairs.length === 0) return <aside className={styles.richCard} data-reader-card="avant-apres"><Markdown content={content} options={options} /></aside>;
  const galleryKind = pairs.every((pair) => pair.kind === pairs[0].kind) ? pairs[0].kind : "mixed";
  return <section className={styles.beforeAfterGallery} data-reader-before-after="true" data-before-after-kind={galleryKind} aria-label="Comparaison avant et après">
    {pairs.map((pair, index) => <article className={styles.beforeAfterPair} data-before-after-kind={pair.kind} key={`${pair.before.text}-${index}`}>
      {pair.contextLabel ? <header className={styles.pairContext}>{pair.contextLabel}</header> : null}
      <TypedPair pair={pair} options={options} />
      {pair.why ? <p className={styles.whyLine}><strong>Pourquoi</strong>{inline(pair.why, options)}</p> : null}
    </article>)}
  </section>;
}
function FaisTimeline({ title, steps, options, directiveIndex }: {
  title?: string;
  steps: readonly string[];
  options: MarkdownOptions;
  directiveIndex: number;
}) {
  const storageKey = faisKey(options.userId, options.chapterId, directiveIndex);
  const headingId = `reader-fais-${(options.chapterId ?? "chapter").replace(/[^a-z0-9_-]/gi, "-")}-${directiveIndex}`;
  const [checked, setChecked] = useState<boolean[]>(() => steps.map(() => false));
  const items = useRef<Array<HTMLLIElement | null>>([]);
  const status = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!storageKey) return;
    try {
      const saved = loadFais(window.localStorage, storageKey, steps.length);
      if (saved) {
        const frame = requestAnimationFrame(() => setChecked(saved));
        return () => cancelAnimationFrame(frame);
      }
    } catch {
      // Private browsing can deny storage; the checklist still works for this visit.
    }
  }, [storageKey, steps.length]);

  const complete = steps.length > 0 && checked.length === steps.length && checked.every(Boolean);
  const toggle = (index: number, value: boolean) => {
    const next = steps.map((_, stepIndex) => stepIndex === index ? value : Boolean(checked[stepIndex]));
    setChecked(next);
    if (storageKey) {
      try {
        saveFais(window.localStorage, storageKey, next);
      } catch {
        // The visible checklist remains interactive when storage is unavailable.
      }
    }
    const finished = next.length > 0 && next.every(Boolean) && !complete;
    void playAppSound(finished ? "confirm" : "select");
    const node = items.current[index]?.querySelector<HTMLElement>("label > span");
    if (node) animateAppElement(node, [{ transform: "scale(.78)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }], "rebond");
    if (finished && status.current) animateAppElement(status.current, [{ opacity: 0, transform: "translateY(5px)" }, { opacity: 1, transform: "none" }], "vif");
  };

  return <section className={styles.faisTimeline} data-reader-fais="" aria-labelledby={headingId} data-complete={complete ? "true" : undefined}>
    <h3 id={headingId}>{title ?? "À faire"}</h3>
    <ol>{steps.map((step, index) => <li ref={(element) => { items.current[index] = element; }} key={`${directiveIndex}-${index}`} data-done={checked[index] ? "true" : undefined}>
      <label>
        <input type="checkbox" data-sfx="none" checked={checked[index] ?? false} onChange={(event) => toggle(index, event.currentTarget.checked)} />
        <span className={styles.faisNumber} aria-hidden="true">{checked[index] ? <Check size={19} strokeWidth={3} /> : index + 1}</span>
        <span className={styles.faisText}>{inline(step, options)}</span>
      </label>
    </li>)}</ol>
    <p ref={status} className={styles.faisStatus} role="status" aria-live="polite" aria-atomic="true">{complete ? <><Check aria-hidden="true" />C’est fait.</> : null}</p>
  </section>;
}


function RichDirective({ kind, title, content, options }: {
  kind: "avant-apres" | "exemple" | "retiens";
  title?: string;
  content: string;
  options: MarkdownOptions;
}) {
  if (kind === "avant-apres") return <BeforeAfterGallery content={content} options={options} />;
  if (kind === "exemple") {
    const example = splitExampleContent(content);
    return <aside className={`${styles.richCard} ${styles.exampleCard}`} data-reader-card="exemple">
      <header><span>Exemple</span><h3>{title ?? "Un cas concret"}</h3>{example.profession ? <p>{example.profession}</p> : null}</header>
      <div className={styles.richCardBody}><Markdown content={example.body} options={options} /></div>
    </aside>;
  }
  return <aside className={`${styles.richCard} ${styles.takeawayCard}`} data-reader-card="retiens">
    <h3>À retenir</h3>
    <div className={styles.richCardBody}><Markdown content={content} options={options} /></div>
  </aside>;
}
function SkillDirectiveCard({ slug, content, options }: { slug?: string; content: string; options: MarkdownOptions }) {
  const skill = slug ? getSkillBySlug(slug) : undefined;
  const description = content.trim().replace(/\s+/g, " ");
  if (!skill || !description || !canDownloadSkill(options.tier ?? null, skill.access)) return null;
  return <aside className={styles.skillDirective} aria-label={`Le skill ${skill.title}`}>
    <div className={styles.skillDirectiveCopy}>
      <span>Le skill</span>
      <strong>{skill.title}</strong>
      <p>{inline(description, options)}</p>
    </div>
    <a className={styles.skillDirectiveAction} href={`/skills#${encodeURIComponent(skill.slug)}`}><FileText aria-hidden="true" />Voir</a>
  </aside>;
}


function stripFrontmatter(content: string): string {
  const normalized = content.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  if (!normalized.startsWith("---\n")) return normalized;
  const end = normalized.slice(4).search(/^(?:---|\.\.\.)\s*$/m);
  return end < 0 ? "" : normalized.slice(4 + end).replace(/^[^\n]*(?:\n|$)/, "");
}

function startsMarkdownBlock(lines: readonly string[], index: number): boolean {
  const line = lines[index] ?? "";
  if (!line.trim()) return true;
  if (parseDirectiveOpening(line) || line.trim() === ":::") return true;
  if (/^\s*\[\[(?:schema|maquette):[^\]\n]+\]\]\s*$/i.test(line)) return true;
  if (/^(?:#{1,6}\s|\s*>\s?|\s*(?:[-+*]|\d+[.)])\s|\s*(?:`{3,}|~{3,}))/.test(line)) return true;
  if (/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line)) return true;
  return /^\s*\|/.test(line) && /^\s*\|(?:\s*:?-{3,}:?\s*\|)+\s*$/.test(lines[index + 1] || "");
}

function Markdown({ content, options }: { content: string; options: MarkdownOptions }) {
  const lines = stripFrontmatter(content).split("\n");
  const blocks: ReactNode[] = [];
  for (let index = 0; index < lines.length;) {
    const line = lines[index];
    if (!line.trim()) { index += 1; continue; }

    const directiveOpening = parseDirectiveOpening(line);
    if (directiveOpening) {
      const key = index;
      const directive = parseReaderDirective(lines, index);
      if (!directive) {
        index += 1;
        continue;
      }
      if (directive.kind === "avant-apres") {
        const groupedContent = [directive.content];
        const firstKinds = new Set(parseBeforeAfterPairs(directive.content).map((pair) => pair.kind));
        const groupKind = firstKinds.size === 1 ? [...firstKinds][0] : undefined;
        let cursor = directive.endIndex + 1;
        while (groupKind) {
          let candidateIndex = cursor;
          while (candidateIndex < lines.length && !lines[candidateIndex].trim()) candidateIndex += 1;
          if (parseDirectiveOpening(lines[candidateIndex] ?? "")?.kind !== "avant-apres") break;
          const candidate = parseReaderDirective(lines, candidateIndex);
          if (!candidate) break;
          const candidatePairs = parseBeforeAfterPairs(candidate.content);
          if (candidatePairs.length === 0 || candidatePairs.some((pair) => pair.kind !== groupKind)) break;
          groupedContent.push(candidate.content);
          cursor = candidate.endIndex + 1;
        }
        blocks.push(<BeforeAfterGallery key={key} content={groupedContent.join("\n\n")} options={options} />);
        index = cursor;
        continue;
      }
      if (directive.kind === "skill") {
        blocks.push(<SkillDirectiveCard key={key} slug={directive.title} content={directive.content} options={options} />);
        index = directive.endIndex + 1;
        continue;
      }

      if (directive.kind === "fais") {
        const steps = parseFaisSteps(directive.content);
        blocks.push(steps.length
          ? <FaisTimeline key={`${options.userId}:${options.chapterId}:${key}`} title={directive.title} steps={steps} options={options} directiveIndex={key} />
          : <Markdown key={key} content={directive.content} options={options} />);
        index = directive.endIndex + 1;
        continue;
      }
      blocks.push(<RichDirective key={key} kind={directive.kind} title={directive.title} content={directive.content} options={options} />);
      index = directive.endIndex + 1;
      continue;
    }

    if (line.trim() === ":::") {
      index += 1;
      continue;
    }

    const visual = line.match(/^\s*\[\[(schema|maquette):([^\]\n]+)\]\]\s*$/i);
    if (visual) {
      blocks.push(<ReaderVisual kind={visual[1].toLowerCase() as ReaderVisualKind} name={visual[2].trim()} key={index} />);
      index += 1;
      continue;
    }

    const fence = line.match(/^\s*(`{3,}|~{3,})\s*([^`]*)$/);
    if (fence) {
      const key = index;
      const code: string[] = [];
      index += 1;
      const close = new RegExp(`^\\s*${fence[1][0]}{${fence[1].length},}\\s*$`);
      while (index < lines.length && !close.test(lines[index])) code.push(lines[index++]);
      if (index < lines.length) index += 1;
      const source = code.join("\n").trim();
      const language = fence[2].trim();
      const shell = /^(?:sh|bash|shell|zsh|powershell|console|terminal)$/i.test(language);
      if (shell || /^(?:[$>] +)?(?:git|hermes|curl|npm|npx|brew|pip|uv)\s/.test(source)) {
        blocks.push(<Command key={key} code={source.replace(/^[$>] +/gm, "")} />);
      } else if (source) {
        const fileName = /\.[a-z0-9]+$/i.test(language) ? language : "Extrait de fichier";
        blocks.push(<figure key={key} className={styles.documentSheet}>
          <figcaption><FileText size={20} aria-hidden="true" />{fileName}</figcaption>
          <div>{source}</div>
        </figure>);
      }
      continue;
    }

    if (/^\s*\|/.test(line) && /^\s*\|(?:\s*:?-{3,}:?\s*\|)+\s*$/.test(lines[index + 1] || "")) {
      const key = index;
      const headers = line.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());
      index += 2;
      const rows: ReactNode[] = [];
      while (index < lines.length && /^\s*\|/.test(lines[index])) {
        const values = lines[index].trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());
        rows.push(<li key={index++}>{headers.map((header, cellIndex) => values[cellIndex] ? <span className={styles.markdownTableCell} key={`${header}-${cellIndex}`}><strong>{inline(header, options)}</strong>{inline(values[cellIndex], options)}</span> : null)}</li>);
      }
      blocks.push(<ul className={styles.markdownTableList} key={key} aria-label={`Repères : ${headers.join(", ")}`}>{rows}</ul>);
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
    if (heading) {
      blocks.push(createElement(`h${Math.min(6, heading[1].length + 1)}`, { key: index }, inline(heading[2], options)));
      index += 1;
      continue;
    }

    if (/^\s*>\s?/.test(line)) {
      const key = index;
      const quote: string[] = [];
      while (index < lines.length && /^\s*>\s?/.test(lines[index])) quote.push(lines[index++].replace(/^\s*>\s?/, ""));
      blocks.push(<blockquote key={key}>{inline(quote.join(" "), options)}</blockquote>);
      continue;
    }

    const list = line.match(/^\s*(?:([-+*])|(\d+)[.)])\s+(.+)$/);
    if (list) {
      const ordered = Boolean(list[2]);
      const key = index;
      const items: ReactNode[] = [];
      while (index < lines.length) {
        const item = lines[index].match(/^\s*(?:([-+*])|(\d+)[.)])\s+(.+)$/);
        if (!item || Boolean(item[2]) !== ordered) break;
        const itemKey = index++;
        items.push(<li key={itemKey}><span className={styles.markdownListMarker} aria-hidden="true">{ordered ? item[2] : null}</span><span className={styles.markdownListText}>{inline(item[3], options)}</span></li>);
      }
      blocks.push(createElement(ordered ? "ol" : "ul", { key, ...(ordered ? { start: Number(list[2]) } : {}) }, items));
      continue;
    }

    if (/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      blocks.push(<hr key={index++} />);
      continue;
    }

    const paragraph = [line];
    const key = index++;
    while (index < lines.length && !startsMarkdownBlock(lines, index)) paragraph.push(lines[index++]);
    blocks.push(<p key={key}>{inline(paragraph.join(" "), options)}</p>);
  }
  return <>{blocks}</>;
}

export function ReaderProse({ section, allowedLocalPaths, localBaseHref }: { section: ReaderProseSection; allowedLocalPaths?: readonly string[]; localBaseHref?: string }) {
  return <>
    <Markdown content={section.content} options={{ allowedLocalPaths, localBaseHref, userId: section.userId, chapterId: section.chapterId, tier: section.tier }} />
    {section.skillFiles?.map((skill) => <article className={styles.skillFile} key={skill.slug}>
      <span className={styles.skillIcon}><FileText aria-hidden="true" /></span>
      <span className={styles.skillCopy}><strong>{skill.title}</strong><span>{skill.description}</span></span>
      <a className={styles.toolButton} href={`/api/skills/${skill.slug}`}><Download aria-hidden="true" />Télécharger</a>
    </article>)}
  </>;
}
