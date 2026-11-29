import { useRef, useState } from "react";
import { toast } from "sonner";
import { ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/** Collects the evidence an admin needs to approve a teacher, then files the request. */
export function VerificationDialog({
  open,
  onOpenChange,
  onSubmitted,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSubmitted: () => void;
}) {
  const { user, profile } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);
  const [qualification, setQualification] = useState("");
  const [employer, setEmployer] = useState(profile?.school ?? "");
  const [regNo, setRegNo] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!user) return;
    if (qualification.trim().length < 10)
      return toast.error("Tell us your qualification (a few words)");
    if (!employer.trim()) return toast.error("Enter the school or institution you teach at");
    if (!phone.trim()) return toast.error("Enter a phone number we can reach you on");
    setBusy(true);
    let certPath: string | null = null;
    const file = fileRef.current?.files?.[0];
    if (file) {
      const ext = (file.name.split(".").pop() ?? "").toLowerCase();
      if (!["pdf", "png", "jpg", "jpeg"].includes(ext) || file.size > 10 * 1024 * 1024) {
        setBusy(false);
        return toast.error("Certificate must be a PDF, PNG or JPG under 10 MB");
      }
      certPath = `${user.id}/verification/${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("documents").upload(certPath, file, {
        contentType: ext === "pdf" ? "application/pdf" : `image/${ext === "jpg" ? "jpeg" : ext}`,
      });
      if (upErr) {
        setBusy(false);
        return toast.error(`Upload failed: ${upErr.message}`);
      }
    }
    const message = [
      `Qualification: ${qualification.trim()}`,
      `School/institution: ${employer.trim()}`,
      regNo.trim() ? `Registration / staff no.: ${regNo.trim()}` : null,
      `Phone: ${phone.trim()}`,
      certPath ? `Certificate file: ${certPath}` : "Certificate file: (none attached)",
    ]
      .filter(Boolean)
      .join("\n");
    const { error } = await supabase
      .from("teacher_verifications")
      .insert({ user_id: user.id, status: "pending", message });
    setBusy(false);
    if (error) {
      if (certPath) await supabase.storage.from("documents").remove([certPath]);
      return toast.error(
        error.code === "23505" ? "You already have a request waiting for review" : error.message,
      );
    }
    toast.success("Request sent. An admin will review it and you'll see the result here.");
    onSubmitted();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" /> Get verified
          </DialogTitle>
          <DialogDescription>
            Verified teachers get a tick and rank higher in Find Teachers. An admin checks these
            details; only admins can see them.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <Label>Qualification</Label>
            <Textarea
              value={qualification}
              onChange={(e) => setQualification(e.target.value)}
              rows={2}
              placeholder="e.g. Bachelor of Education (Mathematics), Makerere University"
            />
          </div>
          <div>
            <Label>School or institution you teach at</Label>
            <Input value={employer} onChange={(e) => setEmployer(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Registration / staff no. (optional)</Label>
              <Input value={regNo} onChange={(e) => setRegNo(e.target.value)} />
            </div>
            <div>
              <Label>Phone</Label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+256…" />
            </div>
          </div>
          <div>
            <Label>Certificate or ID (optional, PDF/PNG/JPG)</Label>
            <Input ref={fileRef} type="file" accept=".pdf,.png,.jpg,.jpeg" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={busy}>
            {busy ? "Sending…" : "Send for review"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
