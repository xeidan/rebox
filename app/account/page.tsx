import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "@/components/auth/logout-button";

export default async function AccountPage() {
  const supabase = await createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: profile, error } = await supabase
    .from("users")
    .select("full_name, email, phone, role, verified")
    .eq("auth_user_id", user.id)
    .single();

  if (error || !profile) {
    return (
      <main className="min-h-[65vh] bg-[#f8f7fb] px-4 py-16">
        <div className="mx-auto max-w-2xl rounded-3xl bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-[#17151c]">Account setup incomplete</h1>
          <p className="mt-3 text-sm leading-6 text-gray-600">
            Your login is active, but your Rebox customer profile could not be loaded.
            Please contact support.
          </p>
          <div className="mt-6"><LogoutButton /></div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[65vh] bg-[#f8f7fb] px-4 py-12">
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#6b50c9]">My Rebox</p>
            <h1 className="mt-2 text-3xl font-bold text-[#17151c]">Your account</h1>
          </div>
          <LogoutButton />
        </div>

        <section className="mt-8 rounded-3xl border border-[#eeeaf6] bg-white p-7 shadow-sm sm:p-9">
          <h2 className="text-lg font-bold text-[#17151c]">Personal information</h2>
          <dl className="mt-6 grid gap-6 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-gray-500">Full name</dt>
              <dd className="mt-1 font-semibold text-gray-900">{profile.full_name || "Not provided"}</dd>
            </div>
            <div>
              <dt className="text-sm text-gray-500">Email address</dt>
              <dd className="mt-1 font-semibold text-gray-900">{profile.email || user.email}</dd>
            </div>
            <div>
              <dt className="text-sm text-gray-500">Phone number</dt>
              <dd className="mt-1 font-semibold text-gray-900">{profile.phone || "Not provided"}</dd>
            </div>
            <div>
              <dt className="text-sm text-gray-500">Account status</dt>
              <dd className="mt-1 font-semibold text-gray-900">
                {profile.verified ? "Verified" : "Email account active"}
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </main>
  );
}
