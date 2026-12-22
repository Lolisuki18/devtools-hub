"use client";

import { STRINGS } from "./signature-verifier.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { useState } from "react";
import {
KeyRound,
ShieldCheck,
ShieldAlert,
CheckCircle2,
XCircle,
Sparkles,Eye,
EyeOff
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";
import {
verifyHmacSha256,
signHmacSha256,
type DecodedJwt,
} from "@/lib/jwt-audit-utils";

interface SignatureVerifierProps {
  decoded: DecodedJwt | null;
  defaultSecret?: string;
  onTokenUpdated?: (newToken: string) => void;
}

export function SignatureVerifier({
  decoded,
  defaultSecret = "",
  onTokenUpdated,
}: SignatureVerifierProps) {
  const ui = useToolStrings(STRINGS);
  const { language } = useLanguage();
  const [secretKey, setSecretKey] = useState<string>(defaultSecret);
  const [showSecret, setShowSecret] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{
    isValid: boolean | null;
    message: string;
    checked: boolean;
  }>({
    isValid: null,
    message: "",
    checked: false,
  });
  const [isVerifying, setIsVerifying] = useState(false);

  // Sync default secret when preset changes (adjusted during render, not in an effect)
  const [prevDefaultSecret, setPrevDefaultSecret] = useState(defaultSecret);
  if (prevDefaultSecret !== defaultSecret) {
    setPrevDefaultSecret(defaultSecret);
    if (defaultSecret !== undefined) {
      setSecretKey(defaultSecret);
      setVerificationResult({ isValid: null, message: "", checked: false });
    }
  }

  // Handle Verify Signature with Web Crypto API
  const handleVerify = async () => {
    if (!decoded) return;
    if (!secretKey.trim()) {
      toast.warning(
        ui.pleaseEnterASecretKey
      );
      return;
    }

    setIsVerifying(true);
    try {
      const res = await verifyHmacSha256(
        decoded.headerB64,
        decoded.payloadB64,
        decoded.signatureB64,
        secretKey,
        language
      );

      setVerificationResult({
        isValid: res.isValid,
        message: res.message,
        checked: true,
      });

      if (res.isValid) {
        toast.success(
          ui.signatureIs100Valid
        );
      } else {
        toast.error(
          ui.signatureMismatchedOrIncorrectSecret
        );
      }
    } catch (caught) {
      const err = caught as Error | undefined;
      setVerificationResult({
        isValid: false,
        message: language === "vi"
          ? (err instanceof Error ? err.message : "Lỗi xác thực chữ ký Web Crypto.")
          : (err instanceof Error ? err.message : "Web Crypto signature verification error."),
        checked: true,
      });
    } finally {
      setIsVerifying(false);
    }
  };

  // Handle Sign Token with current Secret
  const handleSignNew = async () => {
    if (!decoded) return;
    if (!secretKey.trim()) {
      toast.warning(
        ui.pleaseEnterASecretKey2
      );
      return;
    }

    try {
      const signedToken = await signHmacSha256(
        decoded.header,
        decoded.payload,
        secretKey
      );

      if (onTokenUpdated) {
        onTokenUpdated(signedToken);
        toast.success(
          ui.generatedAndAppliedNewSignature
        );
      }

      setVerificationResult({
        isValid: true,
        message: ui.signatureSuccessfullyGeneratedAndVerified,
        checked: true,
      });
    } catch (caught) {
      const err = caught as Error | undefined;
      toast.error(err?.message || (language === "vi" ? "Không thể ký token." : "Could not sign the token."));
    }
  };

  const isAlgNone = (decoded?.header?.alg as string | undefined)?.toLowerCase() === "none";

  return (
    <div className="rounded-xl border border-border/80 bg-card/60 p-3.5 space-y-3.5 shadow-xs">
      <div className="flex items-center justify-between border-b border-border/60 pb-2.5">
        <div className="flex items-center gap-2">
          <KeyRound className="size-4 text-primary" />
          <h3 className="text-xs font-bold text-foreground">
            {ui.defensiveSignatureVerificationSandbox}
          </h3>
        </div>
        <Badge
          variant="outline"
          className="font-mono text-[10px] px-1.5 py-0.5 border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-400"
        >
          crypto.subtle
        </Badge>
      </div>

      {/* Secret Input */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span>{ui.hmacSecretKey}</span>
          <span className="font-mono text-[10px]">SHA-256</span>
        </div>

        <div className="relative flex items-center">
          <input
            type={showSecret ? "text" : "password"}
            value={secretKey}
            onChange={(e) => {
              setSecretKey(e.target.value);
              setVerificationResult({ isValid: null, message: "", checked: false });
            }}
            placeholder={
              ui.enterSecretKeyEG
            }
            className="w-full rounded-lg border border-border bg-background px-3 py-2 pr-10 text-xs font-mono text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary shadow-xs"
          />
          <button
            type="button"
            onClick={() => setShowSecret(!showSecret)}
            className="absolute right-2.5 p-1 text-muted-foreground hover:text-foreground transition-colors"
            title={language === "vi" ? (showSecret ? "Ẩn secret" : "Hiện secret") : showSecret ? "Hide secret" : "Show secret"}
          >
            {showSecret ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
          </button>
        </div>
      </div>

      {/* Verification Status Badge / Banner */}
      {verificationResult.checked && (
        <div
          className={`p-3 rounded-lg border text-xs flex items-start gap-2.5 animate-in fade-in-0 duration-200 ${
            verificationResult.isValid
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
              : "border-red-500/30 bg-red-500/10 text-red-800 dark:text-red-400"
          }`}
        >
          {verificationResult.isValid ? (
            <CheckCircle2 className="size-4 shrink-0 mt-0.5" />
          ) : (
            <XCircle className="size-4 shrink-0 mt-0.5" />
          )}
          <div className="space-y-0.5">
            <div className="font-bold">
              {verificationResult.isValid
                ? ui.signatureValidVerified
                : ui.signatureInvalidKeyMismatch}
            </div>
            <div className="text-[11px] leading-relaxed opacity-90">
              {verificationResult.message}
            </div>
          </div>
        </div>
      )}

      {isAlgNone && (
        <div className="p-2.5 rounded-lg border border-red-500/30 bg-red-500/10 text-red-800 dark:text-red-400 text-xs flex items-center gap-2">
          <ShieldAlert className="size-4 shrink-0" />
          <span>
            {ui.thisTokenUsesAlgNone}
          </span>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center gap-2 pt-0.5">
        <Button
          type="button"
          onClick={handleVerify}
          disabled={!decoded || isVerifying || isAlgNone}
          className="w-full sm:flex-1 gap-1.5 text-xs h-8.5 font-semibold"
        >
          <ShieldCheck className="size-3.5" />
          <span>
            {isVerifying
              ? ui.verifying
              : ui.verifySignature}
          </span>
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={handleSignNew}
          disabled={!decoded || isAlgNone}
          className="w-full sm:w-auto gap-1.5 text-xs h-8.5"
          title={ui.signWithThisSecret}
        >
          <Sparkles className="size-3.5 text-primary" />
          <span>{ui.signToken}</span>
        </Button>
      </div>
    </div>
  );
}
