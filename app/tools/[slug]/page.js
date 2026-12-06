import Link from "next/link";
import { notFound } from "next/navigation";
import { getTool, categoryMeta, TOOLS } from "@/lib/tools";
import Icon from "@/components/ui/Icon";

// Fallback route: live tools have their own static folder which takes
// precedence. This handles registered-but-not-yet-live slugs gracefully.
export function generateStaticParams() {
  return TOOLS.filter((t) => !t.live).map((t) => ({ slug: t.slug }));
}
export default async function Page({ params }) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();
  const cat = categoryMeta(tool.category);

  return (
    <div className="mx-auto max-w-[800px] px-5 sm:px-8 pt-28 pb-10 text-center">
      <div className="flex items-center gap-2 text-[12px] text-muted mb-10 justify-center">
        <Link href="/tools" className="hover:text-ink flex items-center gap-1.5"><Icon name="back" className="w-3.5 h-3.5" /> All tools</Link>
      </div>
      <span className="mx-auto w-14 h-14 rounded-2xl bg-paper-2 border border-line grid place-items-center text-ink-soft mb-6">
        <Icon name={tool.category} className="w-6 h-6" />
      </span>
      <p className="eyebrow mb-3">{cat.name}</p>
      <h1 className="display text-6xl mb-4">{tool.name}</h1>
      <p className="text-ink-soft max-w-md mx-auto text-[15px] mb-8">{tool.blurb}</p>
      <div className="inline-flex items-center gap-2 text-[13px] bg-paper-2 border border-line rounded-full px-4 py-2 mb-10">
        <Icon name="sparkle" className="w-4 h-4 text-accent" /> This tool is in the works
      </div>
      <div>
        <Link href={`/category/${cat.id}`} className="text-[14px] link-sweep inline-flex items-center gap-1.5">
          See the live {cat.name.toLowerCase()} tools <Icon name="arrow" className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
