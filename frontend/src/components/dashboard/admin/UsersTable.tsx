"use client";

import type { AdminUser } from "@/lib/admin-api";

interface UsersTableProps {
  users: AdminUser[];
  loading: boolean;
  busyId: string | null;
  onToggleBlock: (user: AdminUser) => void;
  hideRoleColumn?: boolean;
}

export default function UsersTable({
  users,
  loading,
  busyId,
  onToggleBlock,
  hideRoleColumn = false,
}: UsersTableProps) {
  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Loading users...
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        No matching users found.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
          <tr>
            <th className="px-4 py-3 font-semibold">Name</th>
            <th className="px-4 py-3 font-semibold">Email</th>
            {!hideRoleColumn && (
              <th className="px-4 py-3 font-semibold">Role</th>
            )}
            <th className="px-4 py-3 font-semibold">Phone</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-4 py-3 font-semibold">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {users.map((user) => {
            const blocked = Boolean(
              user.isBlocked || user.status === "blocked",
            );
            const isBusy = busyId === user._id;

            return (
              <tr key={user._id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3 font-medium text-slate-900">
                  {user.name || "Unnamed"}
                </td>
                <td className="px-4 py-3 text-slate-600">{user.email}</td>
                {!hideRoleColumn && (
                  <td className="px-4 py-3 capitalize text-slate-700">
                    {user.role}
                  </td>
                )}
                <td className="px-4 py-3 text-slate-600">
                  {user.phone || "—"}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      blocked
                        ? "bg-red-100 text-red-700"
                        : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    {blocked ? "Blocked" : "Active"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    disabled={isBusy || user.role === "admin"}
                    onClick={() => onToggleBlock(user)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-40 ${
                      blocked
                        ? "bg-emerald-600 hover:bg-emerald-700"
                        : "bg-red-600 hover:bg-red-700"
                    }`}
                  >
                    {isBusy ? "Saving..." : blocked ? "Unblock" : "Block"}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
