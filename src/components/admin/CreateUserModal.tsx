"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createAdminUserApi } from "@/api/admin.api";
import type { AdminRole } from "@/types/admin.types";
import { useToast } from "@/components/ui/Toast";

interface CreateUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  roles: AdminRole[];
}

export function CreateUserModal({ isOpen, onClose, roles }: CreateUserModalProps) {
  const queryClient = useQueryClient();
  const { success, error: toastError } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [roleId, setRoleId] = useState(roles[0]?.id ?? "");

  // Update roleId default if roles load after mount
  if (!roleId && roles.length > 0) {
    setRoleId(roles[0].id);
  }

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await createAdminUserApi({
        email: email.trim(),
        password,
        firstName: firstName.trim() || undefined,
        lastName: lastName.trim() || undefined,
        roleId: roleId || roles[0]?.id,
      });
      if (!res.success) {
        throw new Error(res.error?.message ?? "Failed to create user");
      }
      return res.data;
    },
    onSuccess: (data) => {
      success(`User ${data?.email ?? ""} created successfully`);
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      handleClose();
    },
    onError: (err: Error) => {
      toastError(err.message || "Failed to create user");
    },
  });

  function handleClose() {
    setEmail("");
    setPassword("");
    setFirstName("");
    setLastName("");
    onClose();
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-white border-2 border-black p-6 shadow-[6px_6px_0px_#000]">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-black pb-4 mb-5">
          <div>
            <div className="inline-block bg-[#f5c400] px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-black mb-1">
              Admin Action
            </div>
            <h2 className="text-xl font-black uppercase tracking-tight text-black">
              Create New User
            </h2>
          </div>
          <button
            onClick={handleClose}
            className="text-lg font-bold text-[#6b6b6b] hover:text-black p-1 transition-colors"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="space-y-4"
        >
          {/* Email */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest text-black mb-1">
              Email Address <span className="text-[#e63946]">*</span>
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@example.com"
              className="w-full px-3 py-2 text-sm border-2 border-black bg-white focus:outline-none focus:ring-2 focus:ring-[#f5c400]"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest text-black mb-1">
              Initial Password <span className="text-[#e63946]">* (min 8 chars)</span>
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 text-sm border-2 border-black bg-white focus:outline-none focus:ring-2 focus:ring-[#f5c400]"
            />
          </div>

          {/* Name Fields */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-black mb-1">
                First Name
              </label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="John"
                className="w-full px-3 py-2 text-sm border-2 border-black bg-white focus:outline-none focus:ring-2 focus:ring-[#f5c400]"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-black mb-1">
                Last Name
              </label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Doe"
                className="w-full px-3 py-2 text-sm border-2 border-black bg-white focus:outline-none focus:ring-2 focus:ring-[#f5c400]"
              />
            </div>
          </div>

          {/* Role */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest text-black mb-1">
              Assigned Role <span className="text-[#e63946]">*</span>
            </label>
            <select
              value={roleId}
              onChange={(e) => setRoleId(e.target.value)}
              className="w-full px-3 py-2 text-sm border-2 border-black bg-white focus:outline-none focus:ring-2 focus:ring-[#f5c400] cursor-pointer"
            >
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          {/* Actions */}
          <div className="border-t-2 border-black pt-4 mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-xs font-bold uppercase tracking-widest border-2 border-black bg-white hover:bg-[#f1f1f1] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="px-5 py-2 text-xs font-bold uppercase tracking-widest border-2 border-black bg-[#f5c400] hover:bg-[#e0b200] shadow-[2px_2px_0px_#000] disabled:opacity-50 transition-colors"
            >
              {createMutation.isPending ? "Creating..." : "Create User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
