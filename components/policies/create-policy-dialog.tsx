"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, ShieldPlus } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import * as api from "@/lib/api/endpoints";
import { qk } from "@/lib/api/query-keys";
import { cn } from "@/lib/utils";
import type { CreatePolicyInput, Severity } from "@/types/api";

const SEVERITIES: { value: Severity; label: string }[] = [
  { value: "LOW", label: "Low Risk" },
  { value: "MEDIUM", label: "Medium Risk" },
  { value: "HIGH", label: "High Risk" },
  { value: "CRITICAL", label: "Critical Risk" },
];

export function CreatePolicyDialog({
  open,
  onOpenChange,
  preset,
  agent,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  preset?: Partial<CreatePolicyInput>;
  /** Scope the created policy to this agent (workspace model). */
  agent?: string;
}) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(preset?.name ?? "");
  const [severity, setSeverity] = useState<Severity>(preset?.severity ?? "MEDIUM");
  const [description, setDescription] = useState(preset?.description ?? "");
  const [category, setCategory] = useState(preset?.category ?? "");
  const [busy, setBusy] = useState(false);

  // Keep in sync when opened from a library template.
  function applyPreset() {
    setName(preset?.name ?? "");
    setSeverity(preset?.severity ?? "MEDIUM");
    setDescription(preset?.description ?? "");
    setCategory(preset?.category ?? "");
  }

  async function onSubmit() {
    if (!name.trim()) return;
    setBusy(true);
    try {
      await api.createPolicy(
        {
          name: name.trim(),
          severity,
          description: description.trim() || undefined,
          category: category.trim() || undefined,
        },
        agent,
      );
      await queryClient.invalidateQueries({ queryKey: qk.policies });
      toast.success("Policy created", { description: name.trim() });
      onOpenChange(false);
    } catch (e) {
      toast.error("Couldn't create policy", { description: e instanceof Error ? e.message : String(e) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (o) applyPreset();
        onOpenChange(o);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-sky-400 text-primary-foreground shadow-md shadow-primary/25">
              <ShieldPlus className="size-5" />
            </span>
            <div>
              <DialogTitle>New Security Policy</DialogTitle>
              <DialogDescription>
                Define your protection parameters and severity level.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 py-1">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="pname">Policy name</Label>
              <Input
                id="pname"
                placeholder="e.g. SQL Protection"
                value={name}
                maxLength={60}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Severity level</Label>
              <Select value={severity} onValueChange={(v) => v && setSeverity(v as Severity)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SEVERITIES.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pdesc">Purpose &amp; description</Label>
            <textarea
              id="pdesc"
              rows={3}
              placeholder="What does this policy protect?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={cn(
                "flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs",
                "placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
              )}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={onSubmit} disabled={!name.trim() || busy}>
            {busy && <Loader2 className="size-4 animate-spin" />}
            Confirm Creation
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
