"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Search, Shield, Trash2, UserCheck, UserX } from "lucide-react";
import type { SafeUser, UserRole, UserStatus } from "@/lib/types";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<SafeUser[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const loadUsers = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      const json = await res.json();
      if (json.success) setUsers(json.data || []);
    } catch {
      toast.error("Failed to fetch users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const updateUser = async (
    userId: string,
    patch: { role?: UserRole; status?: UserStatus }
  ) => {
    const res = await fetch("/api/admin/users", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, ...patch }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      toast.error(json.message || "Update failed.");
      return;
    }
    toast.success("User updated.");
    loadUsers();
  };

  const deleteUser = async (u: SafeUser) => {
    if (
      !confirm(
        `Permanently delete account "${u.email}" (${u.rollNumber}) and all of its event registrations?`
      )
    ) {
      return;
    }
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      toast.error(json.message || "Delete failed.");
      return;
    }
    toast.success("User deleted permanently.");
    loadUsers();
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      `${u.name} ${u.email} ${u.rollNumber} ${u.department} ${u.role}`
        .toLowerCase()
        .includes(q)
    );
  }, [users, search]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Users &amp; Role Management
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage student accounts, assign fest admins, or restrict access
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 space-y-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, roll no., or dept..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
          />
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500">
            Loading users...
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="md:hidden space-y-3">
              {filtered.map((u) => (
                <div
                  key={u.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-3 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold font-mono text-slate-900">
                        {u.rollNumber}
                      </p>
                      <p className="text-slate-500 break-all">{u.email}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          u.role === "ADMIN"
                            ? "bg-brand-50 text-brand-700 border border-brand-200"
                            : "bg-slate-200/70 text-slate-700"
                        }`}
                      >
                        {u.role}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          u.status === "ACTIVE"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {u.status}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 text-[11px] text-slate-600 pt-2 border-t border-slate-200/70">
                    <span>Roll: <strong>{u.rollNumber}</strong></span>
                    <span>Phone: <strong>{u.phoneNumber}</strong></span>
                    <span className="col-span-2">
                      {u.department} • {u.academicYear}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        updateUser(u.id, {
                          role: u.role === "ADMIN" ? "STUDENT" : "ADMIN",
                        })
                      }
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold"
                    >
                      <Shield className="w-3.5 h-3.5" />
                      {u.role === "ADMIN" ? "Make Student" : "Make Admin"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateUser(u.id, {
                          status: u.status === "ACTIVE" ? "BLOCKED" : "ACTIVE",
                        })
                      }
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border bg-white font-semibold ${
                        u.status === "ACTIVE"
                          ? "border-amber-200 text-amber-700"
                          : "border-emerald-200 text-emerald-700"
                      }`}
                    >
                      {u.status === "ACTIVE" ? (
                        <>
                          <UserX className="w-3.5 h-3.5" /> Block
                        </>
                      ) : (
                        <>
                          <UserCheck className="w-3.5 h-3.5" /> Activate
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteUser(u)}
                      title="Delete user account"
                      className="p-2 rounded-xl border border-rose-200 bg-white text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-3">Roll Number (from Email)</th>
                    <th className="py-3 px-3">Email ID</th>
                    <th className="py-3 px-3">Role</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-3 font-mono font-bold text-slate-900">
                        {u.rollNumber}
                      </td>
                      <td className="py-3 px-3 text-slate-600">{u.email}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            u.role === "ADMIN"
                              ? "bg-brand-50 text-brand-700 border border-brand-200"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            u.status === "ACTIVE"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-rose-50 text-rose-700"
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateUser(u.id, {
                                role: u.role === "ADMIN" ? "STUDENT" : "ADMIN",
                              })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 font-medium"
                          >
                            <Shield className="w-3 h-3" />
                            {u.role === "ADMIN" ? "Make Student" : "Make Admin"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateUser(u.id, {
                                status: u.status === "ACTIVE" ? "BLOCKED" : "ACTIVE",
                              })
                            }
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border font-medium ${
                              u.status === "ACTIVE"
                                ? "border-amber-200 text-amber-700 hover:bg-amber-50"
                                : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                            }`}
                          >
                            {u.status === "ACTIVE" ? (
                              <>
                                <UserX className="w-3 h-3" /> Block
                              </>
                            ) : (
                              <>
                                <UserCheck className="w-3 h-3" /> Activate
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteUser(u)}
                            title="Delete user account"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 font-medium"
                          >
                            <Trash2 className="w-3 h-3" /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
