"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2, FolderOpen, X } from "lucide-react";
import type { MediaAsset } from "@/types/cms";

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  onImageCommitted?: (url: string) => void;
  mediaLibrary?: MediaAsset[];
  onMediaUploaded?: (asset: MediaAsset) => void;
  allowClear?: boolean;
  hint?: string;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  onImageCommitted,
  mediaLibrary = [],
  onMediaUploaded,
  allowClear = false,
  hint,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/media/upload", {
        method: "POST",
        body: formData,
      });
      const text = await res.text();
      let data: { item?: MediaAsset; error?: string } = {};
      try {
        data = JSON.parse(text) as { item?: MediaAsset; error?: string };
      } catch {
        data = { error: res.status === 413 ? "File too large (keep under 4 MB)." : `Upload failed (${res.status}).` };
      }
      if (!res.ok || !data.item) {
        setError(data.error || `Upload failed (${res.status}).`);
        return;
      }
      onChange(data.item.url);
      onImageCommitted?.(data.item.url);
      onMediaUploaded?.(data.item);
    } catch {
      setError("Network error during upload.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-bold text-slate-700">{label}</label>
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5">
        <div className="flex h-16 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white">
          {value ? (
            <img src={value} alt={label} className="h-full w-full object-contain" />
          ) : (
            <span className="text-[10px] text-slate-400">No image</span>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/api/media/... or https://..."
            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 outline-none focus:border-[#1D63FF]"
          />
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D63FF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ImagePlus className="h-3.5 w-3.5" />
              )}
              <span>{uploading ? "Uploading..." : "Upload Image"}</span>
            </button>

            {mediaLibrary.length > 0 && (
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <FolderOpen className="h-3.5 w-3.5" />
                <span>Library</span>
              </button>
            )}

            {allowClear && value && (
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  onImageCommitted?.("");
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
          {hint && <p className="text-[11px] text-slate-400">{hint}</p>}
          {error && <p className="text-[11px] font-medium text-red-600">{error}</p>}
        </div>
      </div>

      {pickerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="max-h-[80vh] w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
              <h4 className="text-sm font-bold text-[#0C1844]">Select From Media Library</h4>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid max-h-[65vh] grid-cols-3 gap-3 overflow-y-auto p-5 sm:grid-cols-4">
              {mediaLibrary.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => {
                    onChange(asset.url);
                    onImageCommitted?.(asset.url);
                    setPickerOpen(false);
                  }}
                  className="group overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-left hover:border-[#1D63FF]"
                >
                  <div className="aspect-square bg-white p-1">
                    <img
                      src={asset.url}
                      alt={asset.originalName}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <p className="truncate px-2 py-1 text-[10px] font-medium text-slate-600">
                    {asset.originalName}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
