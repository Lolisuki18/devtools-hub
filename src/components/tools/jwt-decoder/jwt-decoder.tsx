"use client";

import { OpenInMenu } from "@/components/shared/open-in-menu";
import { useHandoff } from "@/lib/use-handoff";
import { useMemo, useState } from "react";
import { Check, ChevronDown, Copy, Eraser, KeyRound, Sparkles, type LucideIcon } from "lucide-react";
import { toast } from "sonner";

import { STRINGS } from "./jwt-decoder.strings";
import { JwtDecodedPanel } from "./jwt-decoded-panel";
import { JwtSignatureCard } from "./jwt-signature-card";
import { JwtTokenInput } from "./jwt-token-input";
import { ToolLayout } from "@/components/layout/tool-layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { useCopy } from "@/lib/use-copy";
import { decodeJwt, JWT_PRESETS, type JwtPreset } from "@/lib/jwt-utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface JwtDecoderProps {
  icon: LucideIcon;
}

export function JwtDecoder({ icon }: JwtDecoderProps) {
  const ui = useToolStrings(STRINGS);
  const { copy } = useCopy();
  const { dict, language } = useLanguage();
  const t = dict.jwtDecoder;

  // Initialize with the standard active auth token preset
  const defaultPreset = JWT_PRESETS[0];

  const [rawToken, setRawToken] = useState(defaultPreset.token);
  useHandoff("jwt-decoder", (text) => setRawToken(text.trim()));
  const [secret, setSecret] = useState(defaultPreset.secret);
  const [isBase64Secret, setIsBase64Secret] = useState(false);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);


  // Decode JWT
  const decodeResult = useMemo(() => {
    return decodeJwt(rawToken, language);
  }, [rawToken, language]);

  // Check if algorithm is RSA (RS256, RS384, RS512) or ECDSA
  const isRsaAlg = useMemo(() => {
    const alg = decodeResult.algorithm.toUpperCase();
    return alg.startsWith("RS") || alg.startsWith("PS") || alg.startsWith("ES");
  }, [decodeResult.algorithm]);


  // Actions
  const handleApplyPreset = (preset: JwtPreset) => {
    setRawToken(preset.token);
    setSecret(preset.secret);
    toast.success(
      language === "vi"
        ? `Đã áp dụng mẫu "${preset.titleVi}"`
        : `Applied preset "${preset.titleEn}"`
    );
  };

  const handleCopyText = async (text: string, keyName: string, successMsg?: string) => {
    if (await copy(text, undefined, successMsg || dict.common.copiedToast)) {
      setCopiedKey(keyName);
      setTimeout(() => setCopiedKey(null), 1500);
    }
  };


  const handleClear = () => {
    setRawToken("");
    setSecret("");
    toast.info(dict.common.clear);
  };


  return (
    <ToolLayout
      title={dict.tools["jwt-decoder"].title}
      description={dict.tools["jwt-decoder"].description}
      icon={icon}
      actions={
        <>
          <OpenInMenu text={rawToken} targets={["jwt-security-audit"]} />
          {/* Sample Presets Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="sm" className="gap-1.5" />}
            >
              <Sparkles className="size-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>{t.loadSample}</span>
              <ChevronDown className="size-3 opacity-60" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                {ui.selectSampleToken}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {JWT_PRESETS.map((preset) => (
                <DropdownMenuItem
                  key={preset.id}
                  onClick={() => handleApplyPreset(preset)}
                  className="flex flex-col items-start gap-1 py-2 cursor-pointer"
                >
                  <div className="flex items-center gap-2 font-medium text-xs text-foreground">
                    <KeyRound className="size-3.5 text-emerald-700 dark:text-emerald-400" />
                    <span>{language === "vi" ? preset.titleVi : preset.titleEn}</span>
                  </div>
                  <span className="text-[11px] text-muted-foreground line-clamp-1 pl-5.5">
                    {language === "vi" ? preset.descriptionVi : preset.descriptionEn}
                  </span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Copy Payload JSON */}
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              handleCopyText(
                decodeResult.payloadJsonFormatted,
                "payload-btn",
                t.copiedPayloadToast
              )
            }
            disabled={!decodeResult.payload}
            className="gap-1.5"
          >
            {copiedKey === "payload-btn" ? (
              <Check className="size-3.5 text-emerald-700 dark:text-emerald-400" />
            ) : (
              <Copy className="size-3.5" />
            )}
            <span className="sr-only sm:not-sr-only">{t.copyPayload}</span>
          </Button>

          {/* Clear */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Eraser className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{t.clear}</span>
          </Button>
        </>
      }
      statusBar={
        <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-3">
            {/* Algorithm Badge */}
            <span className="font-mono font-semibold text-foreground flex items-center gap-1.5">
              <span className="text-muted-foreground">alg:</span>
              <Badge
                variant="outline"
                className="h-5 px-1.5 font-mono text-[10px] font-bold border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
              >
                {decodeResult.algorithm}
              </Badge>
            </span>

            <span className="text-muted-foreground/50">•</span>

            {/* Expiration Status Badge */}
            {decodeResult.hasExpiration ? (
              decodeResult.isExpired ? (
                <Badge
                  variant="outline"
                  className="h-5 px-2 gap-1.5 border-rose-500/50 bg-rose-500/15 text-rose-800 dark:text-rose-400 font-bold shadow-2xs"
                >
                  <span className="size-1.5 rounded-full bg-rose-500 animate-pulse" />
                  <span>{ui.expired}</span>
                  <span suppressHydrationWarning className="font-normal font-sans text-[10px]">
                    ({language === "vi" ? decodeResult.timeRemainingVi : decodeResult.timeRemainingEn})
                  </span>
                </Badge>
              ) : (
                <Badge
                  variant="outline"
                  className="h-5 px-2 gap-1.5 border-emerald-500/50 bg-emerald-500/15 text-emerald-800 dark:text-emerald-400 font-bold shadow-2xs"
                >
                  <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>{ui.active}</span>
                  <span suppressHydrationWarning className="font-normal font-sans text-[10px]">
                    ({language === "vi" ? decodeResult.timeRemainingVi : decodeResult.timeRemainingEn})
                  </span>
                </Badge>
              )
            ) : (
              <Badge variant="outline" className="h-5 px-2 text-muted-foreground text-[10px]">
                {ui.noExpClaim}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <span suppressHydrationWarning className="font-mono text-[11px]">
              {rawToken.length.toLocaleString("en-US")} {dict.common.chars}
            </span>
          </div>
        </div>
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-3 p-4 overflow-hidden">
        {/* Main 2-Column Responsive Workspace */}
        <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
          {/* LEFT COLUMN: Encoded JWT Input & Signature Verification */}
          <div className="flex h-full min-h-0 flex-1 flex-col gap-3">
            <JwtTokenInput rawToken={rawToken} setRawToken={setRawToken} decodeResult={decodeResult} />

            <JwtSignatureCard
              rawToken={rawToken}
              secret={secret}
              setSecret={setSecret}
              isBase64Secret={isBase64Secret}
              setIsBase64Secret={setIsBase64Secret}
              decodeResult={decodeResult}
              isRsaAlg={isRsaAlg}
            />
          </div>

          <JwtDecodedPanel decodeResult={decodeResult} />
        </div>
      </div>
    </ToolLayout>
  );
}
