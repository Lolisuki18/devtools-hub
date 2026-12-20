"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Eye, EyeOff, KeyRound, ShieldCheck, ShieldX } from "lucide-react";

import { STRINGS } from "./jwt-decoder.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { useTextFileDrop } from "@/lib/use-file-drop";
import { verifyJwtSignature, type JwtDecodeResult } from "@/lib/jwt-utils";

interface JwtSignatureCardProps {
  rawToken: string;
  secret: string;
  setSecret: (secret: string) => void;
  isBase64Secret: boolean;
  setIsBase64Secret: (value: boolean) => void;
  decodeResult: JwtDecodeResult;
  /** RS and PS tokens are verified with a PEM public key instead of a shared secret. */
  isRsaAlg: boolean;
}

/** Signature verification: secret / public-key input plus the live verified / invalid status. */
export function JwtSignatureCard({ rawToken, secret, setSecret, isBase64Secret, setIsBase64Secret, decodeResult, isRsaAlg }: JwtSignatureCardProps) {
  const ui = useToolStrings(STRINGS);
  const { dict, language } = useLanguage();
  const t = dict.jwtDecoder;
  const [showSecret, setShowSecret] = useState(false);

  // Signature Verification State
  const [verificationState, setVerificationState] = useState<{
    status: "verified" | "invalid" | "unsupported" | "empty";
    messageVi: string;
    messageEn: string;
  }>({
    status: "empty",
    messageVi: "Nhập khóa để kiểm tra chữ ký.",
    messageEn: "Enter key to verify signature.",
  });

  useEffect(() => {
    let isCancelled = false;

    async function checkSignature() {
      if (!decodeResult.isValid || !secret.trim()) {
        setVerificationState({
          status: "empty",
          messageVi: isRsaAlg
            ? "Dán Public Key (chuẩn PEM) để xác thực chữ ký RSA."
            : "Nhập secret key để kiểm tra chữ ký.",
          messageEn: isRsaAlg
            ? "Paste RSA Public Key (PEM format) to verify signature."
            : "Enter secret key to verify signature.",
        });
        return;
      }

      const res = await verifyJwtSignature(rawToken, secret, isBase64Secret);
      if (!isCancelled) {
        setVerificationState(res);
      }
    }

    const timer = setTimeout(checkSignature, 150);
    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [rawToken, secret, isBase64Secret, decodeResult.isValid, isRsaAlg]);

  const fileDrop2 = useTextFileDrop((text) => setSecret(text));

  return (

    <div className="rounded-xl border border-input bg-card/50 p-3 shadow-xs flex flex-col gap-2 shrink-0">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-4 text-emerald-700 dark:text-emerald-400" />
          <span className="text-xs font-semibold text-foreground">
            {t.verifySignature}
          </span>
          <Badge variant="outline" className="h-4 px-1.5 text-[9px] font-mono font-bold border-muted-foreground/30">
            {decodeResult.algorithm}
          </Badge>
        </div>

        {/* Status Indicator */}
        {verificationState.status === "verified" ? (
          <Badge
            variant="outline"
            className="h-5 px-2 gap-1 border-emerald-500/40 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-semibold"
          >
            <CheckCircle2 className="size-3" />
            <span>{t.signatureVerified}</span>
          </Badge>
        ) : verificationState.status === "invalid" ? (
          <Badge
            variant="outline"
            className="h-5 px-2 gap-1 border-rose-500/40 bg-rose-500/15 text-rose-800 dark:text-rose-300 font-semibold"
          >
            <ShieldX className="size-3" />
            <span>{t.signatureInvalid}</span>
          </Badge>
        ) : verificationState.status === "unsupported" ? (
          <Badge variant="outline" className="h-5 px-2 text-muted-foreground text-[10px]">
            {decodeResult.algorithm}
          </Badge>
        ) : null}
      </div>

      {/* Secret or Public Key Input */}
      {isRsaAlg ? (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[11px] font-medium text-foreground flex items-center gap-1.5">
              <KeyRound className="size-3 text-rose-700 dark:text-rose-400" />
              <span>{ui.publicKeyPemFormat}</span>
            </span>
            {secret && (
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setSecret("")}
                className="h-5 px-1.5 text-[10px] text-muted-foreground hover:text-foreground"
              >
                {t.clear}
              </Button>
            )}
          </div>
          <textarea {...fileDrop2}
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            placeholder={`-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA...\n-----END PUBLIC KEY-----`}
            rows={3}
            spellCheck={false}
            className="w-full rounded-lg border border-input bg-background/80 p-2 font-mono text-[11px] leading-relaxed outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20 text-foreground placeholder:text-muted-foreground/50 resize-y"
          />
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <div className="relative flex-1 flex items-center rounded-lg border border-input bg-background/80 px-2.5 shadow-2xs focus-within:border-emerald-500/60 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all">
            <input
              type={showSecret ? "text" : "password"}
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              placeholder={t.secretPlaceholder}
              className="h-8 w-full bg-transparent font-mono text-xs outline-none text-foreground placeholder:text-muted-foreground/60 pr-7"
              spellCheck={false}
            />
            <button
              type="button"
              onClick={() => setShowSecret(!showSecret)}
              className="absolute right-2 p-1 text-muted-foreground hover:text-foreground cursor-pointer"
              title={showSecret ? (ui.hideSecret) : (ui.showSecret)}
            >
              {showSecret ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
            </button>
          </div>

          {secret && (
            <Button
              variant="ghost"
              size="xs"
              onClick={() => setSecret("")}
              className="h-8 px-2 text-xs text-muted-foreground"
            >
              {t.clear}
            </Button>
          )}
        </div>
      )}

      {/* Bottom Options & Verification Description */}
      <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-0.5">
        {!isRsaAlg ? (
          <label className="flex items-center gap-1.5 select-none cursor-pointer hover:text-foreground">
            <input
              type="checkbox"
              checked={isBase64Secret}
              onChange={(e) => setIsBase64Secret(e.target.checked)}
              className="size-3 rounded border-input text-emerald-700 dark:text-emerald-400 focus:ring-emerald-500 cursor-pointer accent-emerald-600"
            />
            <span>{t.secretBase64}</span>
          </label>
        ) : (
          <span className="text-[10px] text-muted-foreground font-mono">
            {ui.formatSpkiPkcs8Pem}
          </span>
        )}

        <span className="truncate pl-2 text-right">
          {language === "vi" ? verificationState.messageVi : verificationState.messageEn}
        </span>
      </div>
    </div>
  );
}
