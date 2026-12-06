import { Camera, ImageUp, Loader2, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

// Mobile root cause this replaces: the picker used to be opened through a
// <label> pointing at a visually hidden input. iOS Safari and several Android
// WebViews do not forward that tap to a clipped input, so the native picker
// never opened, while a desktop browser was fine. On top of that the long MIME
// `accept` list made some Android choosers resolve an intent they could not
// handle. Now the native input itself covers the styled button, so the tap goes
// straight to the OS picker, with a plain `image/*` accept. The input value is
// cleared when it is tapped (not inside onChange), because resetting it in
// onChange can invalidate the chosen File on iOS.
const MAX_MB = 12;
const IMAGE_NAME = /\.(jpe?g|png|webp|heic|heif|avif)$/i;

function PhotoInput({ label, capture, busy, onChange, className, contentClassName, children }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-full focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background",
        busy && "pointer-events-none opacity-50",
        className,
      )}
    >
      <span
        className={cn(
          "pointer-events-none flex min-h-12 w-full items-center justify-center gap-2 px-4 text-sm font-bold",
          contentClassName,
        )}
      >
        {children}
      </span>
      <input
        type="file"
        accept="image/*"
        capture={capture}
        disabled={busy}
        aria-label={label}
        onChange={onChange}
        onClick={(event) => {
          event.currentTarget.value = "";
        }}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      />
    </div>
  );
}

export function ImagePicker({ preview, busy, onFile, onClear }) {
  const [notice, setNotice] = useState("");
  const [brokenPreview, setBrokenPreview] = useState(false);

  const handleChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const isImage = file.type ? file.type.startsWith("image/") : IMAGE_NAME.test(file.name || "");
    if (!isImage) {
      setNotice("That file type is not supported. Please choose a JPG, PNG or WebP photo.");
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setNotice(`That image is larger than ${MAX_MB} MB. Please choose a smaller photo.`);
      return;
    }

    setNotice("");
    setBrokenPreview(false);
    onFile(file);
  };

  return (
    <div>
      {preview ? (
        <div className="relative">
          {brokenPreview ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-secondary/30 px-4 py-10 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-lavender/70">
                <ImageUp className="h-6 w-6" aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-bold">Image selected</p>
              <p className="mt-1 text-xs text-muted-foreground">
                This device cannot preview the file, but we can still read it.
              </p>
            </div>
          ) : (
            <img
              src={preview}
              alt="Selected image to scan"
              onError={() => setBrokenPreview(true)}
              className="mx-auto max-h-64 w-auto rounded-2xl object-contain"
            />
          )}

          {busy && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-2xl bg-background/80 text-center">
              <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
              <p className="text-sm font-bold">Reading your image…</p>
              <p className="text-xs text-muted-foreground">This usually takes a few seconds.</p>
            </div>
          )}

          {!busy && (
            <button
              type="button"
              onClick={onClear}
              aria-label="Remove selected image"
              className="absolute right-2 top-2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-card/95 text-foreground shadow-sm"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>
      ) : (
        <PhotoInput
          label="Choose a photo from your gallery"
          busy={busy}
          onChange={handleChange}
          className="rounded-2xl border border-dashed border-border bg-secondary/30"
          contentClassName="flex-col py-8 text-center"
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-pink/60">
            <Camera className="h-6 w-6" aria-hidden="true" />
          </span>
          <span className="mt-1">Tap to choose a photo from your gallery</span>
          <span className="text-xs font-semibold text-muted-foreground">
            Nothing is saved until you confirm the details.
          </span>
        </PhotoInput>
      )}

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <PhotoInput
          label="Choose a photo from your gallery"
          busy={busy}
          onChange={handleChange}
          className="bg-primary text-primary-foreground"
        >
          <ImageUp className="h-4 w-4" aria-hidden="true" />
          {preview ? "Replace image" : "Choose from gallery"}
        </PhotoInput>
        <PhotoInput
          label="Take a photo with the camera"
          capture="environment"
          busy={busy}
          onChange={handleChange}
          className="border border-input text-foreground"
        >
          <Camera className="h-4 w-4" aria-hidden="true" />
          Take photo
        </PhotoInput>
      </div>

      {notice && <p className="mt-3 text-sm font-semibold text-destructive">{notice}</p>}
    </div>
  );
}

export default ImagePicker;