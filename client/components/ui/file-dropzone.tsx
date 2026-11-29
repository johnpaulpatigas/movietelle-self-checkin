"use client";

import { useId, useRef, useState } from "react";
import { FileText, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

export function FileDropzone({
  value,
  onChange,
  accept = "image/*,.pdf",
  label = "Upload identification",
  hint = "PDF, JPG or PNG · up to 10 MB",
  error,
}: {
  value?: string;
  onChange: (file: File | null) => void;
  accept?: string;
  label?: string;
  hint?: string;
  error?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const hintId = useId();
  const errorId = useId();
  const [dragging, setDragging] = useState(false);

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        const file = event.dataTransfer.files[0];
        if (file) {
          onChange(file);
        }
      }}
      className={cn(
        "rounded-control border border-dashed px-4 py-6 text-center transition-colors",
        dragging ? "border-primary bg-primary/5" : "border-line bg-canvas/40",
        error && "border-danger",
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(event) => onChange(event.target.files?.[0] ?? null)}
        aria-label={label}
        aria-describedby={error ? errorId : hintId}
      />
      {value ? (
        <div className="flex flex-col items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-full bg-success/10 text-success">
            <FileText className="size-4" aria-hidden />
          </span>
          <div>
            <p className="text-sm font-medium text-ink">{value}</p>
            <p className="text-xs text-muted">Document ready to submit</p>
          </div>
          <Button
            variant="subtle"
            size="sm"
            onClick={() => {
              onChange(null);
              if (inputRef.current) {
                inputRef.current.value = "";
              }
            }}
          >
            Choose a different file
          </Button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-full bg-surface text-muted shadow-subtle">
            <UploadCloud className="size-4" aria-hidden />
          </span>
          <div>
            <p className="text-sm font-medium text-ink">{label}</p>
            <p id={hintId} className="mt-0.5 text-xs text-muted">
              {hint}
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => inputRef.current?.click()}
          >
            Browse files
          </Button>
        </div>
      )}
      {error ? (
        <p id={errorId} role="alert" className="mt-2 text-xs text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
