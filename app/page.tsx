// app/page.tsx
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { SignInWithGoogleButton, SignOutButton } from "./_components/google-btn";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function Home() {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user;

  return (
    <div className="p-6 space-y-6 max-w-xl mx-auto">
      {!user ? (
        <SignInWithGoogleButton />
      ) : (
        <div className="flex items-center justify-between border border-neutral-200 p-4 rounded-lg">
          <p className="text-neutral-700">
            Logged in as: <span className="font-semibold">{user.email}</span>
          </p>
          <SignOutButton />
        </div>
      )}
    </div>
  );
}
