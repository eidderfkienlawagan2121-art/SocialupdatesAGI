import { redirect } from "next/navigation";
import ReviewCard from "@/components/admin/ReviewCard";
import { db } from "@/lib/db";
import { requirePageUser } from "@/lib/guards";
import { can } from "@/lib/permissions";

export default async function ApprovalsPage() {
  const user = await requirePageUser();
  if (!can({ id: user.id, role: user.role }, "post:approve")) redirect("/home");

  const posts = await db.post.findMany({
    where: { status: "PENDING", deletedAt: null },
    orderBy: { createdAt: "asc" },
    take: 50,
    include: { author: { select: { fullName: true } }, media: { orderBy: { position: "asc" } }, departments: { include: { department: true }, orderBy: { department: { name: "asc" } } } },
  });

  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold text-emerald-950">Approvals</h1>
      {posts.length === 0 && <p className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">No posts are waiting.</p>}
      {posts.map((p) => (
        <ReviewCard
          key={p.id + p.updatedAt.toISOString()}
          id={p.id}
          author={p.author.fullName}
          audience={p.departments.map((d) => d.department.name)}
          body={p.body}
          updatedAt={p.updatedAt.toISOString()}
          media={p.media.map((m) => ({ id: m.id, kind: m.kind }))}
        />
      ))}
    </div>
  );
}
