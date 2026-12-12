"use client";

import { authClient } from "@/lib/auth-client";
import UserAvatar from "@/components/dashboard/vendor/UserAvatar";
import { card, heading, muted } from "@/components/dashboard/vendor/styles";

export default function VendorProfilePage() {
  const { data: session } = authClient.useSession();
  const user = session?.user;

  if (!user) return <p className={muted}>Loading profile...</p>;

  const details = [
    { label: "Name", value: user.name },
    { label: "Email", value: user.email },
    { label: "Role", value: (user as { role?: string }).role ?? "vendor" },
    {
      label: "Joined",
      value: new Date(user.createdAt).toLocaleDateString("en-GB"),
    },
  ];

  return (
    <section className="space-y-4">
      <h1 className={`text-2xl font-bold ${heading}`}>My Profile</h1>

      <div className={`${card} p-6`}>
        <div className="flex items-center gap-4">
          <UserAvatar
            name={user.name}
            image={user.image}
            className="h-20 w-20 text-2xl"
          />
          <div className="min-w-0">
            <p className={`truncate text-xl font-bold ${heading}`}>
              {user.name}
            </p>
            <p className={`truncate text-sm ${muted}`}>{user.email}</p>
          </div>
        </div>

        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          {details.map((detail) => (
            <div key={detail.label}>
              <dt className={`text-sm ${muted}`}>{detail.label}</dt>
              <dd className={`wrap-break-word font-medium ${heading}`}>
                {detail.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
