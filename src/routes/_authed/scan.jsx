import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { BackHeader } from "@/components/BackHeader";
import { ScanReview } from "@/components/ScanReview";
import { ImagePicker } from "@/components/scan/ImagePicker";
import { scanExpense } from "@/lib/server-fns";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/scan")({
  head: () => ({ meta: [{ title: "Scan · Penglowy" }] }),
  component: ScanPage,
});

const MODES = [
  { id: "receipt", label: "Receipt", hint: "Photograph a paper receipt and we pull out the merchant, total and items." },
  { id: "bank", label: "Bank screenshot", hint: "Pick a banking or e-wallet screenshot from your gallery and we read the transaction." },
  { id: "photo", label: "Photo", hint: "Snap what you bought and we suggest a category. You add the price." },
];

function ScanPage() {
  const navigate = useNavigate();
  const runScan = useServerFn(scanExpense);
  const [mode, setMode] = useState("receipt");
  const [preview, setPreview] = useState(null);
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const previewRef = useRef(null);

  const clearPreview = () => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = null;
    setPreview(null);
  };

  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    },
    [],
  );

  async function handleFile(file) {
    setError("");
    setDraft(null);
    clearPreview();
    const url = URL.createObjectURL(file);
    previewRef.current = url;
    setPreview(url);
    setBusy(true);
    let uploaded = false;
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      uploaded = true;
      const result = await runScan({ data: { fileUrl: file_uri, kind: mode } });
      const fields = result?.fields || {};
      setDraft({
        ...fields,
        kind: mode,
        amount: mode === "photo" ? "" : fields.amount,
      });
    } catch {
      setError(
        uploaded
          ? "We could not read that image. Try a clearer photo, or record it manually."
          : "We could not upload that photo. Check your connection and try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  function resetImage() {
    clearPreview();
    setDraft(null);
    setError("");
  }

  const active = MODES.find((item) => item.id === mode);

  return (
    <div className="mx-auto max-w-2xl">
      <BackHeader title="Snap & track" />

      <div className="grid grid-cols-3 gap-1 rounded-full bg-muted p-1">
        {MODES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setMode(item.id);
              setDraft(null);
              setError("");
            }}
            aria-pressed={mode === item.id}
            className={cn(
              "min-h-11 rounded-full px-2 text-xs font-bold transition-colors sm:text-sm",
              mode === item.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <p className="mt-3 text-sm text-muted-foreground">{active.hint}</p>

      {draft ? (
        <div className="mt-4 rounded-[var(--radius)] border border-border bg-card p-5 shadow-sm">
          <ScanReview draft={draft} onCancel={resetImage} onSaved={() => navigate({ to: "/transactions" })} />
        </div>
      ) : (
        <div className="mt-4 rounded-[var(--radius)] border border-border bg-card p-5 shadow-sm">
          <ImagePicker preview={preview} busy={busy} onFile={handleFile} onClear={resetImage} />

          {error && <p className="mt-3 text-sm font-semibold text-destructive">{error}</p>}

          <div className="mt-4 flex items-start gap-2 rounded-2xl bg-brand-lavender/60 p-3 text-xs">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>
              AI reads the image and fills in the details for you. JPG, PNG and WebP work best. Always check the amount and
              category before saving — you stay in control.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}