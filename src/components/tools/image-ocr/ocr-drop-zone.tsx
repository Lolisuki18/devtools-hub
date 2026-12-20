"use client";

import type React from "react";
import { FileImage, Trash2, UploadCloud } from "lucide-react";

import { STRINGS } from "./image-ocr.strings";
import { Button } from "@/components/ui/button";

export interface OcrImageMeta {
  name: string;
  size: string;
  width: number;
  height: number;
}

interface OcrDropZoneProps {
  dropZoneRef: React.RefObject<HTMLDivElement | null>;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  imageSrc: string | null;
  imageMeta: OcrImageMeta | null;
  isDragging: boolean;
  isLoading: boolean;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  onFile: (file: File) => void;
  onClear: () => void;
  ui: Record<keyof typeof STRINGS.vi, string>;
}

/** Drag-and-drop target that also shows the chosen image preview, its metadata and the change/clear actions. */
export function OcrDropZone({ dropZoneRef, fileInputRef, imageSrc, imageMeta, isDragging, isLoading, onDragOver, onDragLeave, onDrop, onFile, onClear, ui }: OcrDropZoneProps) {
  return (
        <div
          ref={dropZoneRef}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => {
            if (!imageSrc) fileInputRef.current?.click();
          }}
          className={`relative flex min-h-[220px] flex-1 flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 text-center transition-all ${
            isDragging
              ? "border-primary bg-primary/10 scale-[0.99]"
              : imageSrc
              ? "border-border/80 bg-background/40"
              : "border-border/80 hover:border-primary/60 hover:bg-muted/30 cursor-pointer"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/bmp,image/gif"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                onFile(e.target.files[0]);
              }
            }}
          />

          {imageSrc ? (
            /* Uploaded Image Preview */
            <div className="flex h-full w-full flex-col items-center justify-between gap-3">
              <div className="relative flex max-h-[300px] w-full flex-1 items-center justify-center overflow-hidden rounded-lg bg-black/25 p-1 border border-border/40">
                {/* eslint-disable-next-line @next/next/no-img-element -- local blob/data URL preview */}
                <img
                  src={imageSrc}
                  alt={ui.previewAlt}
                  className="max-h-full max-w-full object-contain rounded drop-shadow-md"
                />
              </div>

              {/* Metadata & Actions */}
              <div className="w-full flex items-center justify-between text-[11px] font-mono text-muted-foreground bg-muted/40 border border-border/50 px-3 py-1.5 rounded-lg">
                <div className="truncate max-w-[200px] flex items-center gap-1.5 text-foreground font-medium">
                  <FileImage className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span className="truncate">{imageMeta?.name || "image.png"}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {imageMeta && <span>{imageMeta.width}x{imageMeta.height} px</span>}
                  <span className="text-border">|</span>
                  <span>{imageMeta?.size}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  disabled={isLoading}
                  className="gap-1.5 text-xs h-7.5"
                >
                  <UploadCloud className="size-3.5" />
                  <span>{ui.changeImage}</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onClear();
                  }}
                  disabled={isLoading}
                  className="gap-1.5 text-xs h-7.5 text-destructive hover:bg-destructive/10 border-destructive/30"
                >
                  <Trash2 className="size-3.5" />
                  <span>{ui.clear}</span>
                </Button>
              </div>
            </div>
          ) : (
            /* Empty state prompt */
            <div className="space-y-3 py-6">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary transition-transform group-hover:scale-105">
                <UploadCloud className="h-7 w-7" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">
                  {ui.dragDropImageHereOr}
                </p>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  {ui.supportsPngJpgWebpBmp}
                </p>
              </div>
              <div className="pt-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-primary text-primary-foreground shadow-xs">
                  <FileImage className="w-3.5 h-3.5" />
                  {ui.browseFromDevice}
                </span>
              </div>
            </div>
          )}
        </div>
  );
}
