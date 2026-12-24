import Avatar from "@/components/Avatar";
import Link from "next/link";
import { notFound } from "next/navigation";
import PostCard from "@/components/feed/PostCard";
import AvatarUpload from "@/components/profile/AvatarUpload";
import PrivacyToggle from "@/components/profile/PrivacyToggle";
import { db } from "@/lib/db";
import { requirePageUser } from "@/lib/guards";
import { ROLE_LABEL } from "@/lib/permissions";
import { listPosts } from "@/lib/posts";
import { canSeeContact } from "@/lib/profile";

export default async function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const viewer = await requirePageUser();
  const { id } = await params;
  const person = await db.user.findFirst({ where: { id, isActive: true }, include: { department: true, role: true } });
  if (!person) notFound();

  const own = person.id === viewer.id;
  const showContact = canSeeContact(viewer, person);
  const { posts } = await listPosts({ user: viewer, authorId: person.id, take: 10 });

  const Row = ({ label, value }: { label: string; value: string }) => (
    <div>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="break-all text-sm font-medium text-slate-800">{value}</dd>
    </div>
  );

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link href="/people" className="text-sm text-emerald-700 hover:underline">← All people</Link>

      <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-emerald-900/10">
        <div className="flex items-center gap-4">
          <Avatar userId={person.id} name={person.fullName} className="h-16 w-16 bg-emerald-700 text-xl text-white" />
          <div className="min-w-0">
            <h1 className="truncate text-xl font-semibold text-emerald-950">{person.fullName}</h1>
            <span className="mt-1 inline-block rounded-full bg-lime-400/20 px-2.5 py-0.5 text-xs font-semibold text-lime-700">{ROLE_LABEL[person.role.name]}</span>
          </div>
        </div>

        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          <Row label="Department" value={person.department?.name ?? "Not set"} />
          {showContact ? (
            <>
              <Row label="Email" value={person.email} />
              <Row label="Employee ID" value={person.employeeId} />
            </>
          ) : (
            <div>
              <dt className="text-xs text-slate-500">Contact</dt>
              <dd className="text-sm text-slate-400">Hidden by this person</dd>
            </div>
          )}
        </dl>

        {own && <AvatarUpload hasPicture={!!person.avatarKey} />}
        {own && <PrivacyToggle initial={person.hideContactInfo} />}
      </section>

      <h2 className="pt-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
        {own ? "Your recent posts" : "Recent posts"}
      </h2>
      {posts.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 shadow-sm ring-1 ring-emerald-900/10">No posts yet.</div>
      ) : (
        <div className="space-y-4">{posts.map((p) => <PostCard key={p.id} post={p} />)}</div>
      )}
    </div>
  );
}
