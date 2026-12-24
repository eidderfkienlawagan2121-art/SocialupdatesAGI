import Composer from "@/components/feed/Composer";
import FeedList from "@/components/feed/FeedList";
import PostCard from "@/components/feed/PostCard";
import RightColumn from "@/components/feed/RightColumn";
import WelcomeBanner from "@/components/feed/WelcomeBanner";
import { requirePageUser } from "@/lib/guards";
import { can } from "@/lib/permissions";
import { CATEGORIES, CATEGORY_LABEL, feedHref, TYPE_LABEL } from "@/lib/post-meta";
import { listPosts, parseCategory, parseType } from "@/lib/posts";
import Link from "next/link";
import { db } from "@/lib/db";

export default async function FeedPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; category?: string; scope?: string }>;
}) {
  const user = await requirePageUser();
  const sp = await searchParams;
  const type = parseType(sp.type);
  const category = parseCategory(sp.category);
  const departmentOnly = sp.scope === "department";
  const filtered = !!(type || category || departmentOnly);

  // Pinned posts get their own section on the unfiltered feed and are left out of the main list there.
  const pinnedResult = filtered ? null : await listPosts({ user, pinned: "only", take: 20 });
  const feed = await listPosts({ user, type, category, departmentOnly, pinned: filtered ? "any" : "exclude" });

  const departments = await db.department.findMany({
    // Employees may only choose their own department.
    where: can({ id: user.id, role: user.role }, "post:approve") ? {} : { id: user.departmentId ?? -1 },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
  const canCompose = can({ id: user.id, role: user.role }, "post:create");
  const heading = filtered
    ? [type ? TYPE_LABEL[type] + "s" : null, category ? CATEGORY_LABEL[category] : null].filter(Boolean).join(" · ")
    : "News Feed";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      {/* Small screens: filters as a scrollable row of chips instead of the sidebar. */}
      <div className="-mt-2 flex gap-2 overflow-x-auto pb-1 lg:hidden">
        {[{ label: "All", href: "/home", active: !filtered }, ...CATEGORIES.map((c) => ({ label: CATEGORY_LABEL[c], href: feedHref({ type, category: c }), active: category === c }))].map((c) => (
          <Link key={c.label} href={c.href} className={`shrink-0 rounded-full px-3 py-1 text-sm ${c.active ? "bg-emerald-700 text-white" : "bg-white text-slate-700 ring-1 ring-emerald-900/10"}`}>
            {c.label}
          </Link>
        ))}
      </div>

      <section className="min-w-0 space-y-4">
        {!filtered && <WelcomeBanner fullName={user.fullName} departmentId={user.departmentId} />}
        <h1 className="text-xl font-semibold text-emerald-950">{heading}</h1>
        <nav aria-label="Audience" className="flex gap-1 rounded-xl bg-white p-1 shadow-sm ring-1 ring-emerald-900/10">
          {[{ label: "All", href: "/home", active: !departmentOnly }, { label: "Department", href: "/home?scope=department", active: departmentOnly }].map((t) => (
            <Link key={t.label} href={t.href} aria-current={t.active ? "page" : undefined} className={`flex-1 rounded-lg py-2 text-center text-sm font-semibold ${t.active ? "bg-emerald-700 text-white" : "text-slate-600 hover:bg-emerald-50"}`}>
              {t.label}
            </Link>
          ))}
        </nav>
        {canCompose && <Composer authorId={user.id} departments={departments} authorName={user.fullName} needsApproval={!can({ id: user.id, role: user.role }, "post:approve")} />}

        {pinnedResult && pinnedResult.posts.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Pinned</h2>
            {pinnedResult.posts.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        )}

        <FeedList
          key={feed.posts.map((p) => p.id + p.updatedAt).join("|")}
          initialPosts={feed.posts}
          initialCursor={feed.nextCursor}
          scope={departmentOnly ? "department" : undefined}
          type={type}
          category={category}
          excludePinned={!filtered}
        />
      </section>

      <aside className="min-w-0 lg:block">
        <div className="lg:sticky lg:top-24">
          <RightColumn />
        </div>
      </aside>
    </div>
  );
}
