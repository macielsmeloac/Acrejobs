import { useRef, useState } from "react";
import { Upload, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";

type Props = {
  bucket: "curriculos" | "logos" | "avatars";
  accept: string;
  label: string;
  publicBucket?: boolean;
  onUploaded: (url: string, path: string) => void;
};

export function FileUploader({ bucket, accept, label, publicBucket, onUploaded }: Props) {
  const { user } = useAuth();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function handle(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    if (file.size > 10 * 1024 * 1024) { toast.error("Arquivo maior que 10MB"); return; }
    setBusy(true);
    const ext = file.name.split(".").pop();
    const path = `${user.id}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: true, contentType: file.type });
    if (error) { toast.error(error.message); setBusy(false); return; }
    let url = "";
    if (publicBucket) {
      url = supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
    } else {
      const { data } = await supabase.storage.from(bucket).createSignedUrl(path, 60 * 60 * 24 * 365);
      url = data?.signedUrl ?? "";
    }
    onUploaded(url, path);
    toast.success("Arquivo enviado");
    setBusy(false);
    if (ref.current) ref.current.value = "";
  }

  return (
    <div>
      <input ref={ref} type="file" accept={accept} className="hidden" onChange={handle} />
      <Button type="button" variant="outline" onClick={() => ref.current?.click()} disabled={busy}>
        {busy ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Upload className="h-4 w-4 mr-2" />}
        {label}
      </Button>
    </div>
  );
}
