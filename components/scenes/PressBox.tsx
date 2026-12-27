import Image from "next/image";
import Link from "next/link";
import { Old_Standard_TT, Source_Serif_4 } from "next/font/google";
import PaperDrop from "@/components/ui/PaperDrop";
import { getMediumArticles, type MediumArticle } from "@/lib/medium";

/* Only this scene is set like a newspaper, so its fonts live here. */
const masthead = Old_Standard_TT({ weight: "700", subsets: ["latin"], preload: false });
const serif = Source_Serif_4({ subsets: ["latin"], preload: false });

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

/** The opening words of an article as plain text, cut at a sentence if one is near. */
function opening(html: string, words: number) {
  const text = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)]
    .map((m) => m[1].replace(/<[^>]+>/g, " ").trim())
    .map((p) => (/[\p{L}\p{N}]$/u.test(p) ? `${p}.` : p))
    .join(" ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&(\w+);/g, (all, name) => entities[name] ?? all)
    .replace(/\s+/g, " ")
    .replace(/ ([,.!?:;])/g, "$1")
    .trim();
  const cut = text.split(" ").slice(0, words).join(" ");
  if (cut.length === text.length) return text;
  const stop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  return stop > cut.length * 0.6 ? cut.slice(0, stop + 1) : `${cut.replace(/[,.:;]$/, "")}…`;
}

const headline = (title: string) => title.replace(/\s+([:!?,])/g, "$1");

function Picture({ article, className }: { article: MediumArticle; className: string }) {
  if (!article.thumbnail) return null;
  return (
    <div className={`relative overflow-hidden bg-[#D9D0BC] ${className}`}>
      <Image
        src={article.thumbnail}
        alt=""
        fill
        sizes="(max-width: 1024px) 92vw, 620px"
        className="object-cover mix-blend-multiply grayscale contrast-[1.2] transition-[filter] duration-700 group-hover:grayscale-0"
      />
    </div>
  );
}

function Lead({ article }: { article: MediumArticle }) {
  return (
    <article>
      <Link href={`/press-box/${article.slug}`} className="group block">
        <h3 className="text-[clamp(1.8rem,1.2rem+2vw,2.9rem)] font-bold leading-[1.08] tracking-[-0.015em] text-balance decoration-2 underline-offset-4 group-hover:underline">
          {headline(article.title)}
        </h3>
        <p className="mt-2 font-body text-sm text-[#5A4F42]">
          By Ritesh Chintakindi, <time>{article.pubDate}</time>
        </p>
        <Picture article={article} className="mt-4 aspect-[16/9]" />
        <p className="mt-4 font-body text-base leading-[1.6] sm:columns-2 sm:gap-8 [column-rule:1px_solid_rgba(23,19,15,0.25)] first-letter:float-left first-letter:mr-2 first-letter:mt-[0.08em] first-letter:text-[3.3rem] first-letter:font-bold first-letter:leading-[0.78]">
          {opening(article.content, 105)}
        </p>
      </Link>
    </article>
  );
}

function Column({ article }: { article: MediumArticle }) {
  return (
    <article>
      <Link href={`/press-box/${article.slug}`} className="group block">
        <Picture article={article} className="mb-3 aspect-[2/1]" />
        <h3 className="text-[1.3rem] font-bold leading-[1.16] tracking-[-0.01em] decoration-1 underline-offset-[3px] group-hover:underline">
          {headline(article.title)}
        </h3>
        <p className="mt-2 font-body text-[0.95rem] leading-[1.55]">{opening(article.content, 26)}</p>
        <p className="mt-1.5 font-body text-sm text-[#5A4F42]">
          <time>{article.pubDate}</time>
        </p>
      </Link>
    </article>
  );
}

const rule = "border-[rgba(23,19,15,0.3)]";

/* ─── Scene 8: the morning paper, on the desk ───────────────────────────── */
export default async function PressBox() {
  const [lead, ...rest] = await getMediumArticles();

  return (
    <section
      id="press-box"
      className="relative overflow-hidden px-3 sm:px-[var(--gutter)] py-[15vh]"
      style={{ background: "radial-gradient(ellipse 70% 60% at 50% 32%, #4A3222 0%, #2A1B12 48%, #140D09 100%)" }}
    >
      <PaperDrop>
        <div
          lang="en"
          className={`${serif.className} relative px-5 pt-7 pb-9 text-ink sm:px-11 sm:pt-10 sm:pb-12`}
          style={{
            // Newsprint, with the soft crease where it was folded
            background:
              "linear-gradient(to bottom, transparent calc(50% - 26px), rgba(70,50,25,0.1) 50%, rgba(255,255,255,0.22) calc(50% + 1px), transparent calc(50% + 30px)), radial-gradient(ellipse at 50% 40%, #F1EBDD 0%, #E9E1CF 70%, #DDD2BB 100%)",
          }}
        >
          <header>
            <h2 className={`${masthead.className} text-center leading-[1.05] tracking-[-0.01em] whitespace-nowrap text-[min(9.2vw,6.4rem)]`}>
              The Paddock Press
            </h2>
            <div className="mt-4 flex justify-between gap-6 border-y-[3px] border-double border-ink py-1.5 font-body text-sm">
              <p>Hyderabad, India</p>
              <a
                href="https://medium.com/@riteshchintakindi"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-[3px] decoration-1 hover:decoration-2"
              >
                All articles on Medium
              </a>
            </div>
          </header>

          {lead ? (
            <div className="mt-6 grid gap-x-7 gap-y-8 lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)]">
              <Lead article={lead} />
              {rest.length > 0 && (
                <div className={`grid content-start gap-6 border-t pt-7 sm:grid-cols-2 lg:grid-cols-1 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7 ${rule}`}>
                  {rest.slice(0, 2).map((a, i) => (
                    <div key={a.id} className={i ? `max-sm:border-t max-sm:pt-6 lg:border-t lg:pt-6 ${rule}` : ""}>
                      <Column article={a} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className="mt-10 text-2xl font-bold">
              The presses are quiet right now. My articles are on Medium in the meantime.
            </p>
          )}

          {rest.length > 2 && (
            <div className={`mt-8 grid gap-7 border-t pt-7 sm:grid-cols-2 lg:grid-cols-3 ${rule}`}>
              {rest.slice(2).map((a) => (
                <Column key={a.id} article={a} />
              ))}
            </div>
          )}
        </div>
      </PaperDrop>
    </section>
  );
}
