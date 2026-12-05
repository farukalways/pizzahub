"use client";

import { useEffect, useState } from "react";
import { getUsers, setUserBlocked } from "@/services/admin";
import { fmtDate } from "@/lib/format";
import type { AdminUser } from "@/types/admin";
import Modal from "../shared/Modal";

const ROLE_STYLE: Record<string, string> = {
  admin: "bg-purple-100 text-purple-900",
  vendor: "bg-sky-100 text-sky-900",
  customer: "bg-neutral-200 text-neutral-800",
};

const input =
  "rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1E3A2B]";

export default function ManageUsers() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [viewing, setViewing] = useState<AdminUser | null>(null);
  const [notice, setNotice] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    const t = setTimeout(
      () => {
        getUsers({ search, role })
          .then((l) => {
            if (!active) return;
            setUsers(l);
            setError(null);
          })
          .catch((e: Error) => active && setError(e.message))
          .finally(() => active && setLoading(false));
      },
      search ? 300 : 0,
    );
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [search, role]);

  async function toggleBlock(u: AdminUser) {
    const next = !u.blocked;
    if (
      !window.confirm(
        next
          ? `Block ${u.name}? They won't be able to use protected features.`
          : `Unblock ${u.name}?`,
      )
    )
      return;
    setBusyId(u._id);
    setNotice(null);
    try {
      await setUserBlocked(u._id, next);
      setUsers((prev) =>
        prev.map((x) => (x._id === u._id ? { ...x, blocked: next } : x)),
      );
      setViewing((v) => (v && v._id === u._id ? { ...v, blocked: next } : v));
      setNotice({
        type: "ok",
        text: `${u.name} has been ${next ? "blocked" : "unblocked"}.`,
      });
    } catch (e) {
      setNotice({ type: "error", text: (e as Error).message });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Manage users</h2>

      <div className="flex flex-wrap gap-3">
        <input
          type="search"
          aria-label="Search users"
          placeholder="Search by name or email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${input} w-full sm:w-72`}
        />
        <select
          aria-label="Filter by role"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className={`${input} capitalize`}
        >
          <option value="all">All roles</option>
          <option value="customer">Customer</option>
          <option value="vendor">Vendor</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      {notice && (
        <p
          role={notice.type === "error" ? "alert" : "status"}
          className={`rounded-md p-3 text-sm ${notice.type === "ok" ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}
        >
          {notice.text}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-md bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-neutral-600">Loading users…</p>
      ) : users.length === 0 ? (
        <p className="rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-600">
          No users match your search.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50 text-neutral-600">
              <tr>
                <th className="px-4 py-3 font-medium">User</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Joined</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {users.map((u) => (
                <tr
                  key={u._id}
                  className={u.blocked ? "bg-neutral-50 text-neutral-500" : ""}
                >
                  <td className="px-4 py-3">
                    <p className="font-medium">{u.name}</p>
                    <p className="text-xs text-neutral-500">{u.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${ROLE_STYLE[u.role]}`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${u.blocked ? "bg-red-100 text-red-900" : "bg-emerald-100 text-emerald-900"}`}
                    >
                      {u.blocked ? "Blocked" : "Active"}
                    </span>
                  </td>
                  <td className="px-4 py-3">{fmtDate(u.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setViewing(u)}
                        className="rounded-md border border-neutral-300 px-3 py-1.5 text-neutral-900 hover:bg-neutral-50"
                      >
                        Details
                      </button>
                      {u.role !== "admin" && (
                        <button
                          onClick={() => toggleBlock(u)}
                          disabled={busyId === u._id}
                          className={`rounded-md px-3 py-1.5 text-white disabled:opacity-60 ${u.blocked ? "bg-[#1E3A2B] hover:bg-[#16301F]" : "bg-red-600 hover:bg-red-700"}`}
                        >
                          {u.blocked ? "Unblock" : "Block"}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {viewing && (
        <Modal title="User details" onClose={() => setViewing(null)}>
          <dl className="grid grid-cols-[110px_1fr] gap-y-2 text-sm">
            <dt className="text-neutral-600">Name</dt>
            <dd>{viewing.name}</dd>
            <dt className="text-neutral-600">Email</dt>
            <dd>{viewing.email}</dd>
            <dt className="text-neutral-600">Role</dt>
            <dd className="capitalize">{viewing.role}</dd>
            <dt className="text-neutral-600">Status</dt>
            <dd>{viewing.blocked ? "Blocked" : "Active"}</dd>
            {viewing.role === "vendor" && (
              <>
                <dt className="text-neutral-600">Plan</dt>
                <dd className="capitalize">{viewing.plan ?? "free"}</dd>
              </>
            )}
            <dt className="text-neutral-600">Phone</dt>
            <dd>{viewing.phone || "—"}</dd>
            <dt className="text-neutral-600">Address</dt>
            <dd>{viewing.address || "—"}</dd>
            <dt className="text-neutral-600">Joined</dt>
            <dd>{fmtDate(viewing.createdAt)}</dd>
          </dl>
        </Modal>
      )}
    </div>
  );
}
