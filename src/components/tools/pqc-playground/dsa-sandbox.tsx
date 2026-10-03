"use client";

import React, { useState } from "react";
import {
  FileSignature,
  ShieldCheck,
  ShieldAlert,
  Copy,
  Check,
  RefreshCw,
  Sparkles,
  AlertTriangle,
  Cpu,
  Layers,
  Lock,
  Unlock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import {
  generateDsaKeypair,
  signDsaMessage,
  verifyDsaSignature,
  truncateMiddle,
  type DsaKeyPair,
  type DsaSignatureResult,
} from "@/lib/pqc-utils";

interface DsaSandboxProps {
  isVi: boolean;
}

const PRESET_MESSAGES = [
  "Ủy nhiệm chi chuyển khoản $500,000 tới tài khoản Post-Quantum #VN-9821",
  "Bản phát hành phần mềm Firmware v2.4.0 (SHA-256: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855)",
  "TLS 1.3 Server Certificate Verification Token - Valid until 2030",
];

export function DsaSandbox({ isVi }: DsaSandboxProps) {
  const [format, setFormat] = useState<"hex" | "base64">("hex");
  const [keyPair, setKeyPair] = useState<DsaKeyPair | null>(null);
  const [message, setMessage] = useState<string>(PRESET_MESSAGES[0]);
  const [signatureResult, setSignatureResult] = useState<DsaSignatureResult | null>(null);
  const [verificationStatus, setVerificationStatus] = useState<"idle" | "valid" | "invalid">("idle");
  const [keyGenTimeMs, setKeyGenTimeMs] = useState<number | null>(null);
  const [signTimeMs, setSignTimeMs] = useState<number | null>(null);
  const [verifyTimeMs, setVerifyTimeMs] = useState<number | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(label);
    toast.success(isVi ? `Đã sao chép ${label}` : `Copied ${label} to clipboard`);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleGenerateKeypair = () => {
    const t0 = performance.now();
    const kp = generateDsaKeypair();
    const t1 = performance.now();

    setKeyPair(kp);
    setKeyGenTimeMs(Math.round((t1 - t0) * 100) / 100);
    setSignatureResult(null);
    setVerificationStatus("idle");
  };

  const handleSign = () => {
    if (!keyPair) return;
    const t0 = performance.now();
    const res = signDsaMessage(message, keyPair.secretKey);
    const t1 = performance.now();

    setSignatureResult(res);
    setSignTimeMs(Math.round((t1 - t0) * 100) / 100);
    setVerificationStatus("idle");
  };

  const handleVerify = (customMsg = message) => {
    if (!keyPair || !signatureResult) return;
    const t0 = performance.now();
    const isValid = verifyDsaSignature(customMsg, signatureResult.signature, keyPair.publicKey);
    const t1 = performance.now();

    setVerificationStatus(isValid ? "valid" : "invalid");
    setVerifyTimeMs(Math.round((t1 - t0) * 100) / 100);
  };

  // Tamper attack simulation
  const handleTamperMessage = () => {
    const tampered = message + " [TAMPERED_BYTE_0x99]";
    setMessage(tampered);
    handleVerify(tampered);
    toast.error(isVi ? "Đã sửa đổi 1 ký tự trong thông điệp để thử nghiệm tấn công!" : "Tampered message with extra bytes!");
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card/60 p-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge className="bg-emerald-700 text-white dark:bg-emerald-700 text-xs">
              NIST FIPS 204
            </Badge>
            <h3 className="text-base font-bold text-foreground">
              ML-DSA-65 (Dilithium) Module-Lattice Digital Signatures
            </h3>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {isVi
              ? "Chữ ký số kháng lượng tử FIPS 204, bảo vệ tính toàn vẹn và chống giả mạo danh tính trước máy tính lượng tử"
              : "NIST FIPS 204 post-quantum digital signature algorithm protecting integrity against Shor's algorithm"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-md border bg-muted/30 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setFormat("hex")}
              className={`rounded px-2.5 py-1 font-medium transition-colors ${
                format === "hex" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              HEX
            </button>
            <button
              type="button"
              onClick={() => setFormat("base64")}
              className={`rounded px-2.5 py-1 font-medium transition-colors ${
                format === "base64" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              Base64
            </button>
          </div>

          <Button
            onClick={handleGenerateKeypair}
            size="sm"
            className="gap-1.5 bg-emerald-700 hover:bg-emerald-700 text-white"
          >
            <RefreshCw className="size-3.5" />
            <span>{isVi ? "Tạo cặp khóa mới (KeyGen)" : "Generate Keypair"}</span>
          </Button>
        </div>
      </div>

      {!keyPair ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed p-12 text-center">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 mb-4">
            <FileSignature className="size-7" />
          </div>
          <h4 className="text-base font-semibold text-foreground">
            {isVi ? "Chưa có cặp khóa ML-DSA nào được tạo" : "No ML-DSA keypair generated yet"}
          </h4>
          <p className="mt-1 max-w-md text-xs text-muted-foreground">
            {isVi
              ? "Bấm vào 'Tạo cặp khóa mới' để khởi tạo cặp khóa ML-DSA-65 (1,952 bytes Public Key và 4,032 bytes Secret Key) hoàn toàn trong RAM trình duyệt."
              : "Click 'Generate Keypair' to compute an ML-DSA-65 keypair (1,952 bytes Public Key and 4,032 bytes Secret Key) in browser RAM."}
          </p>
          <Button onClick={handleGenerateKeypair} className="mt-4 gap-2 bg-emerald-700 hover:bg-emerald-700 text-white">
            <Sparkles className="size-4" />
            <span>{isVi ? "Bắt đầu KeyGen" : "Start KeyGen"}</span>
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {/* STEP 1: Keypair display */}
          <Card className="border bg-card">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <div className="flex size-6 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 font-bold text-xs">
                    1
                  </div>
                  <span>{isVi ? "Cặp khóa ML-DSA-65 của Người ký (Signer)" : "ML-DSA-65 Signer Keypair"}</span>
                </CardTitle>
                {keyGenTimeMs !== null && (
                  <Badge variant="outline" className="font-mono text-[11px] gap-1">
                    <Cpu className="size-3 text-emerald-700 dark:text-emerald-400" />
                    <span>{keyGenTimeMs} ms</span>
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Public Key */}
                <div className="flex flex-col gap-1.5 rounded-lg border bg-muted/20 p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground flex items-center gap-1.5">
                      <Unlock className="size-3.5 text-emerald-700 dark:text-emerald-400" />
                      <span>Public Key (1,952 bytes)</span>
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        copyToClipboard(
                          format === "hex" ? keyPair.publicKeyHex : keyPair.publicKeyBase64,
                          "ML-DSA Public Key"
                        )
                      }
                      className="h-6 w-6 p-0"
                    >
                      {copiedKey === "ML-DSA Public Key" ? (
                        <Check className="size-3 text-emerald-700 dark:text-emerald-400" />
                      ) : (
                        <Copy className="size-3" />
                      )}
                    </Button>
                  </div>
                  <div className="rounded bg-background p-2 font-mono text-[11px] text-muted-foreground break-all max-h-16 overflow-y-auto border">
                    {format === "hex" ? keyPair.publicKeyHex : keyPair.publicKeyBase64}
                  </div>
                </div>

                {/* Secret Key */}
                <div className="flex flex-col gap-1.5 rounded-lg border bg-muted/20 p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground flex items-center gap-1.5">
                      <Lock className="size-3.5 text-rose-700 dark:text-rose-400" />
                      <span>Secret Key (4,032 bytes)</span>
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(keyPair.secretKeyHex, "ML-DSA Secret Key")}
                      className="h-6 w-6 p-0"
                    >
                      {copiedKey === "ML-DSA Secret Key" ? (
                        <Check className="size-3 text-emerald-700 dark:text-emerald-400" />
                      ) : (
                        <Copy className="size-3" />
                      )}
                    </Button>
                  </div>
                  <div className="rounded bg-background p-2 font-mono text-[11px] text-muted-foreground break-all max-h-16 overflow-y-auto border">
                    {truncateMiddle(keyPair.secretKeyHex, 48, 48)}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* STEP 2: Message & Sign */}
          <Card className="border bg-card">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <div className="flex size-6 items-center justify-center rounded-full bg-sky-500/20 text-sky-700 dark:text-sky-400 font-bold text-xs">
                    2
                  </div>
                  <span>{isVi ? "Ký Thông điệp (Message Signing)" : "Sign Message"}</span>
                </CardTitle>
                {signTimeMs !== null && (
                  <Badge variant="outline" className="font-mono text-[11px] gap-1">
                    <Cpu className="size-3 text-sky-700 dark:text-sky-400" />
                    <span>{signTimeMs} ms</span>
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <label className="font-medium text-foreground">
                    {isVi ? "Nội dung cần ký điện tử:" : "Message to sign:"}
                  </label>
                  <div className="flex gap-1">
                    {PRESET_MESSAGES.map((msg, i) => (
                      <Button
                        key={i}
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setMessage(msg);
                          setSignatureResult(null);
                          setVerificationStatus("idle");
                        }}
                        className="h-6 text-[10px]"
                      >
                        {isVi ? `Mẫu ${i + 1}` : `Sample ${i + 1}`}
                      </Button>
                    ))}
                  </div>
                </div>
                <textarea
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    setVerificationStatus("idle");
                  }}
                  rows={2}
                  className="w-full rounded-md border bg-background p-2.5 font-mono text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="flex items-center gap-3">
                <Button onClick={handleSign} className="gap-2 bg-sky-600 hover:bg-sky-700 text-white">
                  <FileSignature className="size-3.5" />
                  <span>{isVi ? "Thực hiện Ký số (Sign)" : "Compute Signature"}</span>
                </Button>

                {signatureResult && (
                  <span className="text-muted-foreground font-mono text-[11px]">
                    Signature Size: 3,309 bytes (26,472 bits)
                  </span>
                )}
              </div>

              {/* Signature Output */}
              {signatureResult && (
                <div className="flex flex-col gap-1.5 rounded-lg border bg-muted/20 p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground flex items-center gap-1.5">
                      <Layers className="size-3.5 text-sky-700 dark:text-sky-400" />
                      <span>Post-Quantum Signature (sig)</span>
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        copyToClipboard(
                          format === "hex" ? signatureResult.signatureHex : signatureResult.signatureBase64,
                          "ML-DSA Signature"
                        )
                      }
                      className="h-6 w-6 p-0"
                    >
                      {copiedKey === "ML-DSA Signature" ? (
                        <Check className="size-3 text-emerald-700 dark:text-emerald-400" />
                      ) : (
                        <Copy className="size-3" />
                      )}
                    </Button>
                  </div>
                  <div className="rounded bg-background p-2 font-mono text-[11px] text-muted-foreground break-all max-h-20 overflow-y-auto border">
                    {format === "hex" ? signatureResult.signatureHex : signatureResult.signatureBase64}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* STEP 3: Verify & Tamper test */}
          {signatureResult && (
            <Card className="border bg-card">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <div className="flex size-6 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-700 dark:text-indigo-400 font-bold text-xs">
                      3
                    </div>
                    <span>{isVi ? "Xác minh Chữ ký & Thử nghiệm Tấn công Giả mạo" : "Verify & Tamper Attack Test"}</span>
                  </CardTitle>
                  {verifyTimeMs !== null && (
                    <Badge variant="outline" className="font-mono text-[11px] gap-1">
                      <Cpu className="size-3 text-indigo-700 dark:text-indigo-400" />
                      <span>{verifyTimeMs} ms</span>
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4 text-xs">
                <div className="flex flex-wrap items-center gap-3">
                  <Button onClick={() => handleVerify()} className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white">
                    <ShieldCheck className="size-3.5" />
                    <span>{isVi ? "Kiểm tra Chữ ký (Verify)" : "Verify Signature"}</span>
                  </Button>

                  <Button
                    variant="outline"
                    onClick={handleTamperMessage}
                    className="gap-1.5 border-rose-500/40 text-rose-700 hover:bg-rose-500/10 hover:text-rose-700 dark:text-rose-400"
                  >
                    <AlertTriangle className="size-3.5" />
                    <span>{isVi ? "Mô phỏng Giả mạo Nội dung (Tamper)" : "Simulate Tampering Attack"}</span>
                  </Button>
                </div>

                {verificationStatus === "valid" && (
                  <div className="flex items-center gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-emerald-700 dark:text-emerald-400">
                    <ShieldCheck className="size-6 shrink-0" />
                    <div>
                      <div className="font-bold text-sm">
                        {isVi ? "Chữ ký Hợp lệ 100%! (Signature Verified)" : "Signature Valid & Verified!"}
                      </div>
                      <p className="text-xs text-emerald-600/90 dark:text-emerald-400/90 mt-0.5">
                        {isVi
                          ? "Thông điệp hoàn toàn nguyên vẹn và được xác thực chắc chắn ký bởi chủ sở hữu Public Key ML-DSA-65."
                          : "Message integrity is proven and authenticated by the ML-DSA-65 public key owner."}
                      </p>
                    </div>
                  </div>
                )}

                {verificationStatus === "invalid" && (
                  <div className="flex items-center gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-rose-700 dark:text-rose-400">
                    <ShieldAlert className="size-6 shrink-0" />
                    <div>
                      <div className="font-bold text-sm">
                        {isVi ? "CẢNH BÁO: Chữ ký Không Hợp lệ! (Tampering Detected)" : "ALERT: Invalid Signature Detected!"}
                      </div>
                      <p className="text-xs text-rose-600/90 dark:text-rose-400/90 mt-0.5">
                        {isVi
                          ? "Phát hiện nội dung thông điệp hoặc chữ ký đã bị chỉnh sửa, hoặc người ký không sở hữu Secret Key tương ứng."
                          : "Message or signature has been modified, or signer does not hold the matching private key."}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
