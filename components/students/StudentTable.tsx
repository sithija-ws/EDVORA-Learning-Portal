// components/students/StudentTable.tsx
// Displays enrolled students with search filter, semantic status badges,
// and an accessible confirmation Dialog (replacing native browser confirm()).

"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { toggleStudentActive, unenrollStudentFromBatch } from "@/actions/students";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { UserCheck, UserX, Trash2, Edit2, Phone, Search, Loader2 } from "lucide-react";
import type { Profile } from "@/types";

interface StudentTableProps {
  batchId: string;
  students: Array<
    Profile & {
      enrollment_date?: string;
    }
  >;
}

export function StudentTable({ batchId, students }: StudentTableProps) {
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState("");
  const [studentToRemove, setStudentToRemove] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const handleToggle = (studentId: string, currentStatus: boolean) => {
    startTransition(async () => {
      await toggleStudentActive(studentId, currentStatus, batchId);
    });
  };

  const handleConfirmUnenroll = () => {
    if (!studentToRemove) return;
    const { id } = studentToRemove;
    startTransition(async () => {
      await unenrollStudentFromBatch(id, batchId);
      setStudentToRemove(null);
    });
  };

  if (students.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-muted-foreground space-y-3">
        <p className="text-sm font-medium text-foreground">No students enrolled in this batch yet.</p>
        <p className="text-xs text-muted-foreground">
          Add students to grant them access to this batch&apos;s lessons, PDF notes, and announcements.
        </p>
        <Link
          href={`/dashboard/batches/${batchId}/students/new`}
          className="inline-flex h-9 items-center justify-center rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Add First Student
        </Link>
      </div>
    );
  }

  const cleanQuery = query.trim().toLowerCase();
  const filteredStudents = cleanQuery
    ? students.filter(
        (s) =>
          s.full_name.toLowerCase().includes(cleanQuery) ||
          (s.phone && s.phone.toLowerCase().includes(cleanQuery))
      )
    : students;

  return (
    <div className="space-y-3">
      {students.length > 5 && (
        <div className="relative max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter enrolled students..."
            aria-label="Filter enrolled students"
            className="h-9 rounded-xl pl-8 text-xs bg-card"
          />
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/40 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 sm:px-6">Student</th>
                <th className="hidden px-4 py-3 sm:table-cell">Contact</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/80">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-xs text-muted-foreground">
                    No enrolled students match &ldquo;{query}&rdquo;.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr key={student.id} className="transition-colors hover:bg-muted/30">
                    <td className="px-4 py-3 sm:px-6">
                      <div className="font-semibold text-foreground">{student.full_name}</div>
                      <div className="text-xs text-muted-foreground sm:hidden mt-0.5">
                        {student.phone ? (
                          <span className="flex items-center gap-1 font-mono tabular-nums">
                            <Phone className="h-3 w-3" />
                            {student.phone}
                          </span>
                        ) : (
                          "No phone"
                        )}
                      </div>
                    </td>

                    <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">
                      {student.phone ? (
                        <span className="flex items-center gap-1.5 text-xs font-mono tabular-nums">
                          <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                          {student.phone}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground/60">—</span>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      {student.is_active ? (
                        <Badge
                          variant="outline"
                          className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 text-[11px] font-semibold"
                        >
                          Active
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="bg-destructive/10 text-destructive border-destructive/30 text-[11px] font-semibold"
                        >
                          Deactivated
                        </Badge>
                      )}
                    </td>

                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={isPending}
                          onClick={() => handleToggle(student.id, student.is_active)}
                          className="h-8 px-2 text-xs cursor-pointer text-muted-foreground hover:text-foreground"
                          title={student.is_active ? "Deactivate student" : "Activate student"}
                        >
                          {student.is_active ? (
                            <UserX className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <UserCheck className="h-4 w-4 text-primary" />
                          )}
                          <span className="sr-only">
                            {student.is_active ? "Deactivate" : "Activate"}
                          </span>
                        </Button>

                        <Link
                          href={`/dashboard/batches/${batchId}/students/${student.id}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                          title="Edit student"
                        >
                          <Edit2 className="h-4 w-4" />
                          <span className="sr-only">Edit</span>
                        </Link>

                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={isPending}
                          onClick={() =>
                            setStudentToRemove({ id: student.id, name: student.full_name })
                          }
                          className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                          title="Remove from batch"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">Remove from batch</span>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Accessible Confirmation Dialog */}
      <Dialog
        open={Boolean(studentToRemove)}
        onOpenChange={(open) => {
          if (!open && !isPending) setStudentToRemove(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove student from batch?</DialogTitle>
            <DialogDescription>
              <strong>{studentToRemove?.name}</strong> will be unenrolled from this batch and lose access to its batch-specific lessons, notes, and announcements.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => setStudentToRemove(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isPending}
              onClick={handleConfirmUnenroll}
              className="gap-1.5"
            >
              {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Remove Student</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
