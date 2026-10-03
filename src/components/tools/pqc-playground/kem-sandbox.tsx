"use client";

import { useState } from "react";
import {
Key,
ShieldCheck,
Lock,
Unlock,
Copy,
Check,
RefreshCw,
Sparkles,Fingerprint,
Cpu,
Layers
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card,CardContent,CardHeader,CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import {
generateKemKeypair,
encapsulateSecret,
decapsulateSecret,
bytesToHex,
truncateMiddle,
type KemKeyPair,
type KemEncapsulationResult,
} from "@/lib/pqc-utils";

interface KemSandboxProps {
  isVi: boolean;
}

export function KemSandbox({ isVi }: KemSandboxProps) {
  const [format, setFormat] = useState<"hex" | "base64">("hex");
  const [keyPair, setKeyPair] = useState<KemKeyPair | null>(null);
  const [encapResult, setEncapResult] = useState<KemEncapsulationResult | null>(null);
  const [decapsulatedSecretHex, setDecapsulatedSecretHex] = useState<string | null>(null);
  const [keyGenTimeMs, setKeyGenTimeMs] = useState<number | null>(null);
  const [encapTimeMs, setEncapTimeMs] = useState<number | null>(null);
  const [decapTimeMs, setDecapTimeMs] = useState<number | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(label);
    toast.success(isVi ? `Đã sao chép ${label}` : `Copied ${label} to clipboard`);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Step 1: Alice generates Keypair
  const handleGenerateKeypair = () => {
    const t0 = performance.now();
    const kp = generateKemKeypair();
    const t1 = performance.now();

    setKeyPair(kp);
    setKeyGenTimeMs(Math.round((t1 - t0) * 100) / 100);
    setEncapResult(null);
    setDecapsulatedSecretHex(null);
    setEncapTimeMs(null);
    setDecapTimeMs(null);
  };

  // Step 2: Bob encapsulates shared secret using Alice's public key
  const handleEncapsulate = () => {
    if (!keyPair) return;
    const t0 = performance.now();
    const result = encapsulateSecret(keyPair.publicKey);
    const t1 = performance.now();

    setEncapResult(result);
    setEncapTimeMs(Math.round((t1 - t0) * 100) / 100);
    setDecapsulatedSecretHex(null);
    setDecapTimeMs(null);
  };

  // Step 3: Alice decapsulates ciphertext using her secret key
  const handleDecapsulate = () => {
    if (!keyPair || !encapResult) return;
    const t0 = performance.now();
    const recovered = decapsulateSecret(encapResult.ciphertext, keyPair.secretKey);
    const t1 = performance.now();

    const hex = bytesToHex(recovered);
    setDecapsulatedSecretHex(hex);
    setDecapTimeMs(Math.round((t1 - t0) * 100) / 100);
  };

  const isMatched =
    encapResult && decapsulatedSecretHex && encapResult.sharedSecretHex === decapsulatedSecretHex;

  return (
    <div className="flex flex-col gap-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card/60 p-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge className="bg-emerald-700 text-white dark:bg-emerald-700 text-xs">
              NIST FIPS 203
            </Badge>
            <h3 className="text-base font-bold text-foreground">
              ML-KEM-768 (Kyber) Key Encapsulation Mechanism
            </h3>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {isVi
              ? "Cơ chế đóng gói khóa kháng lượng tử chuẩn hóa bởi NIST (2024), thay thế cho RSA và ECDH trong TLS 1.3"
              : "NIST-standardized post-quantum key encapsulation replacing RSA and ECDH in modern TLS 1.3 handshakes"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Format selector */}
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
          <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-800 dark:text-emerald-400 mb-4">
            <Key className="size-7" />
          </div>
          <h4 className="text-base font-semibold text-foreground">
            {isVi ? "Chưa có cặp khóa ML-KEM nào được tạo" : "No ML-KEM keypair generated yet"}
          </h4>
          <p className="mt-1 max-w-md text-xs text-muted-foreground">
            {isVi
              ? "Bấm vào 'Tạo cặp khóa mới' để khởi tạo cặp khóa ML-KEM-768 (1,184 bytes Public Key và 2,400 bytes Secret Key) hoàn toàn trong RAM trình duyệt của bạn."
              : "Click 'Generate Keypair' to compute an ML-KEM-768 keypair (1,184 bytes Public Key and 2,400 bytes Secret Key) 100% inside your browser RAM."}
          </p>
          <Button onClick={handleGenerateKeypair} className="mt-4 gap-2 bg-emerald-700 hover:bg-emerald-700 text-white">
            <Sparkles className="size-4" />
            <span>{isVi ? "Bắt đầu KeyGen" : "Start KeyGen"}</span>
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {/* STEP 1: Alice's Keypair */}
          <Card className="border bg-card">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex size-6 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-800 dark:text-emerald-400 font-bold text-xs">
                    1
                  </div>
                  <CardTitle className="text-sm font-semibold">
                    {isVi ? "Bước 1: Cặp khóa của Alice (Key Generation)" : "Step 1: Alice's Keypair (Key Generation)"}
                  </CardTitle>
                </div>
                {keyGenTimeMs !== null && (
                  <Badge variant="outline" className="font-mono text-[11px] gap-1">
                    <Cpu className="size-3 text-emerald-700 dark:text-emerald-400" />
                    <span>{keyGenTimeMs} ms</span>
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              {/* Public Key */}
              <div className="flex flex-col gap-1.5 rounded-lg border bg-muted/20 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-foreground flex items-center gap-1.5">
                    <Unlock className="size-3.5 text-emerald-700 dark:text-emerald-400" />
                    <span>Alice Public Key (pk)</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="font-mono text-[10px]">
                      1,184 bytes (Lattice Vector)
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        copyToClipboard(
                          format === "hex" ? keyPair.publicKeyHex : keyPair.publicKeyBase64,
                          "Alice Public Key"
                        )
                      }
                      className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
                    >
                      {copiedKey === "Alice Public Key" ? (
                        <Check className="size-3 text-emerald-700 dark:text-emerald-400" />
                      ) : (
                        <Copy className="size-3" />
                      )}
                    </Button>
                  </div>
                </div>
                <div className="rounded bg-background p-2 font-mono text-[11px] text-muted-foreground break-all max-h-20 overflow-y-auto border">
                  {format === "hex" ? keyPair.publicKeyHex : keyPair.publicKeyBase64}
                </div>
              </div>

              {/* Secret Key */}
              <div className="flex flex-col gap-1.5 rounded-lg border bg-muted/20 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-foreground flex items-center gap-1.5">
                    <Lock className="size-3.5 text-rose-700 dark:text-rose-400" />
                    <span>Alice Secret Key (sk)</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="font-mono text-[10px]">
                      2,400 bytes (Private Lattice Matrix)
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(keyPair.secretKeyHex, "Alice Secret Key")}
                      className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
                    >
                      {copiedKey === "Alice Secret Key" ? (
                        <Check className="size-3 text-emerald-700 dark:text-emerald-400" />
                      ) : (
                        <Copy className="size-3" />
                      )}
                    </Button>
                  </div>
                </div>
                <div className="rounded bg-background p-2 font-mono text-[11px] text-muted-foreground break-all max-h-20 overflow-y-auto border">
                  {truncateMiddle(keyPair.secretKeyHex, 64, 64)}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* STEP 2: Bob Encapsulates */}
          <Card className="border bg-card">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex size-6 items-center justify-center rounded-full bg-sky-500/20 text-sky-800 dark:text-sky-400 font-bold text-xs">
                    2
                  </div>
                  <CardTitle className="text-sm font-semibold">
                    {isVi
                      ? "Bước 2: Bob Đóng gói Khóa (Encapsulation)"
                      : "Step 2: Bob Encapsulates Shared Secret"}
                  </CardTitle>
                </div>
                {encapTimeMs !== null && (
                  <Badge variant="outline" className="font-mono text-[11px] gap-1">
                    <Cpu className="size-3 text-sky-700 dark:text-sky-400" />
                    <span>{encapTimeMs} ms</span>
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <p className="text-muted-foreground">
                {isVi
                  ? "Bob nhận Public Key của Alice và chạy thuật toán Encapsulate. Quá trình này sinh ra một Khóa bí mật chung (32 bytes) và bản mã Ciphertext (1,088 bytes) để gửi ngược lại cho Alice qua mạng."
                  : "Bob takes Alice's Public Key and computes Encapsulate(). This derives a 32-byte Shared Secret and a 1,088-byte Ciphertext to send back to Alice over untrusted networks."}
              </p>

              {!encapResult ? (
                <Button onClick={handleEncapsulate} className="gap-2 bg-sky-600 hover:bg-sky-700 text-white">
                  <Lock className="size-3.5" />
                  <span>{isVi ? "Bob: Thực hiện Đóng gói (Encapsulate)" : "Bob: Run Encapsulate()"}</span>
                </Button>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Ciphertext */}
                  <div className="flex flex-col gap-1.5 rounded-lg border bg-muted/20 p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-foreground flex items-center gap-1.5">
                        <Layers className="size-3.5 text-sky-700 dark:text-sky-400" />
                        <span>Ciphertext (ct) - {isVi ? "Gửi qua mạng" : "Sent over network"}</span>
                      </span>
                      <Badge variant="secondary" className="font-mono text-[10px]">
                        1,088 bytes
                      </Badge>
                    </div>
                    <div className="rounded bg-background p-2 font-mono text-[11px] text-muted-foreground break-all max-h-16 overflow-y-auto border">
                      {format === "hex" ? encapResult.ciphertextHex : encapResult.ciphertextBase64}
                    </div>
                  </div>

                  {/* Bob's Shared Secret */}
                  <div className="flex flex-col gap-1.5 rounded-lg border border-sky-500/30 bg-sky-500/5 p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sky-700 dark:text-sky-400 flex items-center gap-1.5">
                        <Fingerprint className="size-3.5" />
                        <span>Bob&apos;s Shared Secret (ss)</span>
                      </span>
                      <Badge className="bg-sky-600 text-white dark:bg-sky-500 text-[10px]">
                        256-bit (32 bytes)
                      </Badge>
                    </div>
                    <div className="rounded bg-background p-2 font-mono text-[11px] text-foreground font-bold break-all border border-sky-500/20">
                      {encapResult.sharedSecretHex}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* STEP 3: Alice Decapsulates */}
          {encapResult && (
            <Card className="border bg-card">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex size-6 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-700 dark:text-indigo-400 font-bold text-xs">
                      3
                    </div>
                    <CardTitle className="text-sm font-semibold">
                      {isVi
                        ? "Bước 3: Alice Mở gói Khóa (Decapsulation)"
                        : "Step 3: Alice Decapsulates Shared Secret"}
                    </CardTitle>
                  </div>
                  {decapTimeMs !== null && (
                    <Badge variant="outline" className="font-mono text-[11px] gap-1">
                      <Cpu className="size-3 text-indigo-700 dark:text-indigo-400" />
                      <span>{decapTimeMs} ms</span>
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4 text-xs">
                <p className="text-muted-foreground">
                  {isVi
                    ? "Alice nhận Ciphertext từ Bob và dùng Secret Key của mình để giải mã (Decapsulate). Nếu thuật toán chính xác, Alice sẽ trích xuất được đúng Khóa bí mật mà Bob đã tạo."
                    : "Alice receives the Ciphertext and uses her Secret Key to run Decapsulate(). If successful, Alice derives the exact identical 256-bit key Bob generated."}
                </p>

                {!decapsulatedSecretHex ? (
                  <Button onClick={handleDecapsulate} className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white">
                    <Unlock className="size-3.5" />
                    <span>{isVi ? "Alice: Thực hiện Mở gói (Decapsulate)" : "Alice: Run Decapsulate()"}</span>
                  </Button>
                ) : (
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/5 p-3">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-indigo-700 dark:text-indigo-400 flex items-center gap-1.5">
                          <Fingerprint className="size-3.5" />
                          <span>Alice&apos;s Derived Shared Secret (ss)</span>
                        </span>
                        <Badge className="bg-indigo-600 text-white dark:bg-indigo-500 text-[10px]">
                          256-bit (32 bytes)
                        </Badge>
                      </div>
                      <div className="rounded bg-background p-2 font-mono text-[11px] text-foreground font-bold break-all border border-indigo-500/20">
                        {decapsulatedSecretHex}
                      </div>
                    </div>

                    {/* Shared Secret Agreement Confirmation */}
                    {isMatched && (
                      <div className="flex items-center gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-emerald-800 dark:text-emerald-400">
                        <ShieldCheck className="size-6 shrink-0" />
                        <div>
                          <div className="font-bold text-sm">
                            {isVi
                              ? "Xác thực Khóa Bí mật Trùng khớp 100%! (Key Agreement Proven)"
                              : "100% Identical Shared Secret Established!"}
                          </div>
                          <p className="text-xs text-emerald-600/90 dark:text-emerald-400/90 mt-0.5">
                            {isVi
                              ? "Alice và Bob đã thiết lập thành công khóa đối xứng 256-bit kháng lượng tử (AES-256-GCM) mà không bao giờ gửi khóa này qua đường truyền công khai."
                              : "Alice & Bob now hold identical 256-bit symmetric keys for AES-256-GCM without exposing the key on the wire."}
                          </p>
                        </div>
                      </div>
                    )}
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
