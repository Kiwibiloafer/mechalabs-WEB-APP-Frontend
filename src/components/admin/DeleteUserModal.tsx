"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteAdminUserApi } from "@/api/admin.api";
import type { AdminUser } from "@/types/admin.types";
import { useToast } from "@/components/ui/Toast";

interface DeleteUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: AdminUser | null;
}

export function DeleteUserModal({ isOpen, onClose, user }: DeleteUserModalProps) {
  const queryClient = useQueryClient();
  const { success, error: toastError } = useToast();

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!user) return;
      const res = await deleteAdminUserApi(user.id);
      if (!res.success) {
        throw new Error(res.error?.message ?? "Failed to delete user");
      }
      return res.data;
    },
    onSuccess: () => {
      success(`User ${user?.email ?? ""} deleted`);
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "devices"] });
      onClose();
    },
    onError: (err: Error) => {
      toastError(err.message || "Failed to delete user");
    },
  });

  if (!isOpen || !user) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-white border-2 border-black p-6 shadow-[6px_6px_0px_#000]">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-black pb-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="inline-block bg-[#e63946] text-white px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest">
              Danger Zone
            </span>
            <h2 className="text-base font-black uppercase tracking-tight text-black">
              Delete User
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-lg font-bold text-[#6b6b6b] hover:text-black p-1 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Warning Body */}
        <div className="space-y-3 mb-6">
          <p className="text-sm text-black">
            Are you sure you want to permanently delete user{" "}
            <span className="font-bold font-mono bg-[#f1f1f1] px-1 py-0.5 border border-[#ccc]">
              {user.email}
            </span>
            ?
          </p>
          <div className="bg-[#fff3cd] border-l-4 border-[#e63946] p-3 text-xs text-[#664d03]">
            <p className="font-bold uppercase tracking-wide text-[10px] text-[#e63946] mb-1">
              Warning
            </p>
            This action is irreversible. All {user._count.devices} device(s) owned by this user,
            along with their datastreams, commands, and credentials, will also be deleted.
          </div>
        </div>

        {/* Actions */}
        <div className="border-t-2 border-black pt-4 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold uppercase tracking-widest border-2 border-black bg-white hover:bg-[#f1f1f1] transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => deleteMutation.mutate()}
            disabled={deleteMutation.isPending}
            className="px-5 py-2 text-xs font-bold uppercase tracking-widest border-2 border-black bg-[#e63946] text-white hover:bg-[#c92a37] shadow-[2px_2px_0px_#000] disabled:opacity-50 transition-colors"
          >
            {deleteMutation.isPending ? "Deleting..." : "Confirm Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
