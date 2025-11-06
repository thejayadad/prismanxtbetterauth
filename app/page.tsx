// app/page.tsx
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { SignInWithGoogleButton, SignOutButton } from "./_components/google-btn";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// Server action: create a post for the logged-in user
async function createPost(formData: FormData) {
  "use server";
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user;
  if (!user) redirect("/login");

  const title = (formData.get("title") as string)?.trim();
  if (!title) return;

  // user.id should come from Better Auth session
  await prisma.post.create({
    data: { title, userId: user.id },
  });

  revalidatePath("/"); // show the new post immediately
}

export default async function Home() {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user;

  const posts = user
    ? await prisma.post.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
      })
    : [];

  return (
    <main className="max-w-2xl mx-auto p-6 space-y-6">
      {/* Header: login/logout + identity */}
      <div className="flex items-center justify-between border border-neutral-200 p-4 rounded-lg bg-white">
        {!user ? (
          <SignInWithGoogleButton />
        ) : (
          <>
            <p className="text-neutral-700">
              Logged in as: <span className="font-semibold">{user.email}</span>
            </p>
            <SignOutButton />
          </>
        )}
      </div>

      {/* Auth-gated create form + list */}
      {!user ? (
        <div className="border border-neutral-200 p-4 rounded-lg bg-white">
          <p className="text-neutral-700">Please log in to create a post.</p>
        </div>
      ) : (
        <>
          {/* Create form */}
          <form
            action={createPost}
            className="flex gap-2 border border-neutral-200 bg-white p-2 rounded-xl shadow-sm"
          >
            <input
              type="text"
              name="title"
              placeholder="Post title"
              className="flex-1 border-none outline-none bg-transparent p-2"
            />
            <button
              type="submit"
              className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg"
            >
              Add
            </button>
          </form>

          {/* List user's posts */}
          {posts.length === 0 ? (
            <div className="text-center py-10 border border-dashed border-neutral-200 rounded-xl bg-white">
              <p className="text-neutral-500">No posts yet. Add one above 👆</p>
            </div>
          ) : (
            <section className="space-y-3">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="bg-white border border-neutral-200 p-4 rounded-xl shadow-sm"
                >
                  <h2 className="font-semibold">{post.title}</h2>
                  <p className="text-xs text-neutral-500 mt-1">
                    {new Date(post.createdAt).toLocaleString()}
                  </p>
                </article>
              ))}
            </section>
          )}
        </>
      )}
    </main>
  );
}
