"use client";

import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  FileCheck2,
  FileText,
  KeyRound,
  Lock,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  type HashAlgorithm,
  type HashResult,
  computeAllHashes,
} from "@/lib/uuid-hash-utils";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/language-provider";

export function HashCalculatorTab() {
  const { language } = useLanguage();

  const [inputMode, setInputMode] = useState<"text" | "file">("text");
  const [rawText, setRawText] = useState("DevForge secure cryptographic workspace");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [uppercase, setUppercase] = useState(false);
  const [enableHmac, setEnableHmac] = useState(false);
  const [hmacSecret, setHmacSecret] = useState("my-secret-key-2026");

  const [hashes, setHashes] = useState<HashResult[]>([]);
  const [hmacSha256, setHmacSha256] = useState<string | undefined>();
  const [hmacSha512, setHmacSha512] = useState<string | undefined>();
  const [isCalculating, setIsCalculating] = useState(false);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Compute hashes for text or file
  const runHashCalculation = useCallback(async () => {
    setIsCalculating(true);
    try {
      let buffer: ArrayBuffer;

      if (inputMode === "text") {
        buffer = new TextEncoder().encode(rawText).buffer as ArrayBuffer;
      } else if (selectedFile) {
        buffer = await selectedFile.arrayBuffer();
      } else {
        buffer = new ArrayBuffer(0);
      }

      const res = await computeAllHashes(
        buffer,
        enableHmac ? hmacSecret : undefined
      );

      setHashes(res.hashes);
      setHmacSha256(res.hmacSha256);
      setHmacSha512(res.hmacSha512);
    } catch (err) {
      console.error("Hashing failed:", err);
    } finally {
      setIsCalculating(false);
    }
  }, [inputMode, rawText, selectedFile, enableHmac, hmacSecret]);

  useEffect(() => {
    const timer = setTimeout(() => {
      runHashCalculation();
    }, 100);

    return () => clearTimeout(timer);
  }, [runHashCalculation]);

  // Copy handler
  const handleCopyHash = async (hashVal: string, keyName: string) => {
    const textToCopy = uppercase ? hashVal.toUpperCase() : hashVal.toLowerCase();
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedKey(keyName);
      toast.success(
        language === "vi"
          ? `Đã sao chép mã ${keyName} vào clipboard`
          : `Copied ${keyName} hash to clipboard`
      );
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      toast.error(language === "vi" ? "Không thể sao chép" : "Failed to copy");
    }
  };

  // Drag and drop for file mode
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col gap-3 p-4 overflow-hidden">
      {/* 2-Column Split Workspace */}
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
        {/* LEFT COLUMN: Input (Text vs File) */}
        <div className="flex h-full min-h-0 flex-1 flex-col gap-3 rounded-xl border border-input bg-card/50 p-3 shadow-xs">
          {/* Mode Switch Tabs & Options */}
          <div className="flex items-center justify-between gap-2 flex-wrap pb-1 border-b border-border/40 shrink-0">
            <div className="flex items-center gap-1 rounded-lg border border-border/80 bg-muted/50 p-1 text-xs shadow-2xs">
              <button
                type="button"
                onClick={() => setInputMode("text")}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-3 py-1 font-semibold transition-all cursor-pointer text-xs",
                  inputMode === "text"
                    ? "bg-card text-foreground shadow-xs border border-border/80 text-emerald-700 dark:text-emerald-400"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                )}
              >
                <FileText className="size-3.5" />
                <span>{language === "vi" ? "Nhập văn bản (Text)" : "Text String"}</span>
              </button>

              <button
                type="button"
                onClick={() => setInputMode("file")}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-3 py-1 font-semibold transition-all cursor-pointer text-xs",
                  inputMode === "file"
                    ? "bg-card text-foreground shadow-xs border border-border/80 text-emerald-700 dark:text-emerald-400"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                )}
              >
                <FileCheck2 className="size-3.5" />
                <span>{language === "vi" ? "Kiểm tra tệp tin (File)" : "File Checksum"}</span>
              </button>
            </div>

            {/* Uppercase toggle */}
            <label className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer select-none">
              <input
                type="checkbox"
                checked={uppercase}
                onChange={(e) => setUppercase(e.target.checked)}
                className="size-3.5 rounded border-input text-emerald-600 focus:ring-emerald-500 cursor-pointer accent-emerald-600"
              />
              <span>{language === "vi" ? "Chữ hoa (HEX)" : "Uppercase"}</span>
            </label>
          </div>

          {/* Text Input Mode */}
          {inputMode === "text" && (
            <div className="flex flex-1 flex-col gap-2 min-h-0">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{language === "vi" ? "Văn bản đầu vào:" : "Input text:"}</span>
                <span className="font-mono text-[11px]" suppressHydrationWarning>
                  {rawText.length.toLocaleString("en-US")} {language === "vi" ? "ký tự" : "characters"} ({new TextEncoder().encode(rawText).length} bytes)
                </span>
              </div>

              <textarea
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder={
                  language === "vi"
                    ? "Nhập hoặc dán chuỗi văn bản cần tính mã băm..."
                    : "Enter or paste text to compute hashes..."
                }
                className="min-h-[140px] flex-1 resize-none rounded-lg border border-border/80 bg-background/80 p-3 font-mono text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/45 outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20 transition-all overflow-auto"
              />
            </div>
          )}

          {/* File Dropzone Mode */}
          {inputMode === "file" && (
            <div className="flex flex-1 flex-col gap-2 min-h-0">
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setSelectedFile(e.target.files[0]);
                  }
                }}
              />

              {!selectedFile ? (
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "flex flex-1 flex-col items-center justify-center p-6 border-2 border-dashed rounded-lg cursor-pointer transition-all gap-2 text-center",
                    isDragging
                      ? "border-emerald-500 bg-emerald-500/10"
                      : "border-border/80 bg-background/60 hover:bg-muted/20"
                  )}
                >
                  <UploadCloud className="size-10 text-muted-foreground/50" />
                  <div className="text-xs font-semibold text-foreground">
                    {language === "vi"
                      ? "Kéo và thả tệp tin vào đây hoặc nhấn để chọn"
                      : "Drag & drop a file here, or click to browse"}
                  </div>
                  <p className="text-[11px] text-muted-foreground max-w-xs">
                    {language === "vi"
                      ? "Tính checksum 100% trong bộ nhớ trình duyệt, không tải tệp lên máy chủ."
                      : "Checksum calculated entirely in-browser memory without server upload."}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-3 p-4 rounded-lg border border-border/80 bg-background/80">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <FileCheck2 className="size-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <div className="overflow-hidden">
                        <div className="font-semibold text-xs text-foreground truncate" title={selectedFile.name}>
                          {selectedFile.name}
                        </div>
                        <div className="text-[11px] text-muted-foreground font-mono">
                          {formatFileSize(selectedFile.size)} • {selectedFile.type || "application/octet-stream"}
                        </div>
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => setSelectedFile(null)}
                      className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                    >
                      <X className="size-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* HMAC Configuration Section */}
          <div className="rounded-lg border border-border/60 bg-muted/20 p-2.5 flex flex-col gap-2 shrink-0">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs font-semibold text-foreground cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={enableHmac}
                  onChange={(e) => setEnableHmac(e.target.checked)}
                  className="size-3.5 rounded border-input text-emerald-600 focus:ring-emerald-500 cursor-pointer accent-emerald-600"
                />
                <KeyRound className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{language === "vi" ? "Chế độ HMAC (Mã xác thực có khóa bí mật)" : "HMAC Mode (Keyed-Hash)"}</span>
              </label>

              {enableHmac && (
                <Badge variant="outline" className="text-[10px] border-emerald-500/30 text-emerald-700 dark:text-emerald-400 font-mono">
                  HMAC Active
                </Badge>
              )}
            </div>

            {enableHmac && (
              <div className="flex items-center gap-2 pt-1 border-t border-border/40">
                <span className="text-[11px] text-muted-foreground whitespace-nowrap">Secret Key:</span>
                <input
                  type="text"
                  value={hmacSecret}
                  onChange={(e) => setHmacSecret(e.target.value)}
                  placeholder="Enter secret key..."
                  className="h-7 flex-1 rounded border border-input bg-background/80 px-2 font-mono text-xs text-foreground outline-none focus:border-emerald-500/60"
                />
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Calculated Hashes List */}
        <div className="flex h-full min-h-0 flex-1 flex-col gap-2 rounded-xl border border-input bg-card/60 p-3 shadow-xs overflow-hidden">
          <div className="flex items-center justify-between gap-2 px-1 shrink-0 pb-1 border-b border-border/40">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-xs font-semibold text-foreground">
                {language === "vi" ? "Kết quả mã băm (Cryptographic Hashes)" : "Cryptographic Hashes"}
              </h3>
            </div>
            <span className="text-[10px] text-muted-foreground font-mono">
              Web Crypto API
            </span>
          </div>

          <div className="flex-1 overflow-auto flex flex-col gap-2.5 pr-1 min-h-0">
            {hashes.map((item) => {
              const displayHex = uppercase ? item.hex.toUpperCase() : item.hex.toLowerCase();
              return (
                <div
                  key={item.algorithm}
                  className="rounded-lg border border-border/80 bg-background/80 p-2.5 flex flex-col gap-1.5 shadow-2xs hover:border-emerald-500/40 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className={cn(
                          "font-mono text-[10px] font-bold px-1.5 py-0",
                          item.algorithm === "SHA-256"
                            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                            : item.algorithm === "MD5"
                            ? "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                            : "border-border bg-muted/60 text-muted-foreground"
                        )}
                      >
                        {item.algorithm}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground/60 font-mono">
                        {item.hex.length * 4} bits ({item.hex.length} chars)
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-muted-foreground/50 font-mono">
                        {item.timeMs}ms
                      </span>
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => handleCopyHash(displayHex, item.algorithm)}
                        className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground cursor-pointer"
                        title={language === "vi" ? `Sao chép mã ${item.algorithm}` : `Copy ${item.algorithm} hash`}
                      >
                        {copiedKey === item.algorithm ? (
                          <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Copy className="size-3" />
                        )}
                      </Button>
                    </div>
                  </div>

                  <div className="font-mono text-xs text-foreground bg-muted/20 p-2 rounded border border-border/40 break-all select-all leading-relaxed">
                    {displayHex}
                  </div>
                </div>
              );
            })}

            {/* HMAC Outputs if active */}
            {enableHmac && (
              <div className="flex flex-col gap-2.5 pt-2 border-t border-dashed border-border/60">
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                  <Lock className="size-3.5" />
                  <span>HMAC Signatures</span>
                </span>

                {hmacSha256 && (
                  <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-2.5 flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="font-mono text-[10px] font-bold border-emerald-500/40 text-emerald-700 dark:text-emerald-300">
                        HMAC-SHA256
                      </Badge>
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => handleCopyHash(hmacSha256, "HMAC-SHA256")}
                        className="h-6 w-6 p-0 text-emerald-700 dark:text-emerald-300 cursor-pointer"
                      >
                        {copiedKey === "HMAC-SHA256" ? (
                          <Check className="size-3" />
                        ) : (
                          <Copy className="size-3" />
                        )}
                      </Button>
                    </div>
                    <div className="font-mono text-xs text-foreground bg-background/80 p-2 rounded border border-emerald-500/20 break-all select-all">
                      {uppercase ? hmacSha256.toUpperCase() : hmacSha256.toLowerCase()}
                    </div>
                  </div>
                )}

                {hmacSha512 && (
                  <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-2.5 flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="font-mono text-[10px] font-bold border-emerald-500/40 text-emerald-700 dark:text-emerald-300">
                        HMAC-SHA512
                      </Badge>
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => handleCopyHash(hmacSha512, "HMAC-SHA512")}
                        className="h-6 w-6 p-0 text-emerald-700 dark:text-emerald-300 cursor-pointer"
                      >
                        {copiedKey === "HMAC-SHA512" ? (
                          <Check className="size-3" />
                        ) : (
                          <Copy className="size-3" />
                        )}
                      </Button>
                    </div>
                    <div className="font-mono text-xs text-foreground bg-background/80 p-2 rounded border border-emerald-500/20 break-all select-all">
                      {uppercase ? hmacSha512.toUpperCase() : hmacSha512.toLowerCase()}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
