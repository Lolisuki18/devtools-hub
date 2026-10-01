// Post-Quantum Cryptography (PQC) - NIST FIPS 203 (ML-KEM) & FIPS 204 (ML-DSA) Utilities
import { ml_kem768 } from "@noble/post-quantum/ml-kem.js";
import { ml_dsa65 } from "@noble/post-quantum/ml-dsa.js";

// Helper utilities for byte conversions
export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function hexToBytes(hex: string): Uint8Array {
  const cleanHex = hex.replace(/[^0-9a-fA-F]/g, "");
  const bytes = new Uint8Array(Math.floor(cleanHex.length / 2));
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(cleanHex.substr(i * 2, 2), 16);
  }
  return bytes;
}

export function truncateMiddle(str: string, lead = 24, trail = 24): string {
  if (str.length <= lead + trail + 3) return str;
  return `${str.slice(0, lead)}...${str.slice(-trail)}`;
}

// ML-KEM-768 (Kyber-768 - NIST FIPS 203) Interfaces & Handlers
export interface KemKeyPair {
  publicKey: Uint8Array;
  secretKey: Uint8Array;
  publicKeyHex: string;
  secretKeyHex: string;
  publicKeyBase64: string;
  createdAt: number;
}

export interface KemEncapsulationResult {
  ciphertext: Uint8Array;
  sharedSecret: Uint8Array;
  ciphertextHex: string;
  sharedSecretHex: string;
  ciphertextBase64: string;
}

export function generateKemKeypair(): KemKeyPair {
  const keys = ml_kem768.keygen();
  return {
    publicKey: keys.publicKey,
    secretKey: keys.secretKey,
    publicKeyHex: bytesToHex(keys.publicKey),
    secretKeyHex: bytesToHex(keys.secretKey),
    publicKeyBase64: bytesToBase64(keys.publicKey),
    createdAt: Date.now(),
  };
}

export function encapsulateSecret(publicKey: Uint8Array): KemEncapsulationResult {
  const result = ml_kem768.encapsulate(publicKey);
  return {
    ciphertext: result.cipherText,
    sharedSecret: result.sharedSecret,
    ciphertextHex: bytesToHex(result.cipherText),
    sharedSecretHex: bytesToHex(result.sharedSecret),
    ciphertextBase64: bytesToBase64(result.cipherText),
  };
}

export function decapsulateSecret(ciphertext: Uint8Array, secretKey: Uint8Array): Uint8Array {
  return ml_kem768.decapsulate(ciphertext, secretKey);
}

// ML-DSA-65 (Dilithium-3 - NIST FIPS 204) Interfaces & Handlers
export interface DsaKeyPair {
  publicKey: Uint8Array;
  secretKey: Uint8Array;
  publicKeyHex: string;
  secretKeyHex: string;
  publicKeyBase64: string;
  createdAt: number;
}

export interface DsaSignatureResult {
  signature: Uint8Array;
  signatureHex: string;
  signatureBase64: string;
}

export function generateDsaKeypair(): DsaKeyPair {
  const keys = ml_dsa65.keygen();
  return {
    publicKey: keys.publicKey,
    secretKey: keys.secretKey,
    publicKeyHex: bytesToHex(keys.publicKey),
    secretKeyHex: bytesToHex(keys.secretKey),
    publicKeyBase64: bytesToBase64(keys.publicKey),
    createdAt: Date.now(),
  };
}

export function signDsaMessage(message: string, secretKey: Uint8Array): DsaSignatureResult {
  const msgBytes = new TextEncoder().encode(message);
  const signature = ml_dsa65.sign(msgBytes, secretKey);
  return {
    signature,
    signatureHex: bytesToHex(signature),
    signatureBase64: bytesToBase64(signature),
  };
}

export function verifyDsaSignature(
  message: string,
  signature: Uint8Array,
  publicKey: Uint8Array
): boolean {
  try {
    const msgBytes = new TextEncoder().encode(message);
    return ml_dsa65.verify(signature, msgBytes, publicKey);
  } catch {
    return false;
  }
}

// Cryptography Size Comparison & MTU Fragmentation Matrix
export interface CryptoAlgorithmSpec {
  id: string;
  name: string;
  family: "Classical (Pre-Quantum)" | "Post-Quantum (NIST FIPS)";
  primitive: "KEM / Key Exchange" | "Digital Signature";
  standard: string;
  underlyingHardProblem: string;
  publicKeyBytes: number;
  privateKeyBytes: number;
  ciphertextOrSigBytes: number;
  quantumSecurityStatus: "Broken by Shor's (0-bit)" | "NIST Level 3 (192-bit Classical / Quantum Safe)";
  descriptionVi: string;
  descriptionEn: string;
}

export const CRYPTO_COMPARISON_SPECS: CryptoAlgorithmSpec[] = [
  {
    id: "rsa_2048",
    name: "RSA-2048",
    family: "Classical (Pre-Quantum)",
    primitive: "KEM / Key Exchange",
    standard: "PKCS #1 / RFC 8017",
    underlyingHardProblem: "Integer Factorization (Phân tích thừa số nguyên)",
    publicKeyBytes: 256,
    privateKeyBytes: 1180,
    ciphertextOrSigBytes: 256,
    quantumSecurityStatus: "Broken by Shor's (0-bit)",
    descriptionVi: "Dễ bị bẻ gãy hoàn toàn bởi thuật toán Shor trên máy tính lượng tử trong thời gian đa thức (O(n³)).",
    descriptionEn: "Completely vulnerable to polynomial-time break via Shor's algorithm on quantum computers.",
  },
  {
    id: "ecc_p256",
    name: "ECC P-256 (ECDSA / ECDH)",
    family: "Classical (Pre-Quantum)",
    primitive: "KEM / Key Exchange",
    standard: "SEC 2 / FIPS 186-4",
    underlyingHardProblem: "Elliptic Curve Discrete Logarithm (ECDLP)",
    publicKeyBytes: 65, // uncompressed (or 33 compressed)
    privateKeyBytes: 32,
    ciphertextOrSigBytes: 64, // ECDSA raw r, s (or ECDH 32)
    quantumSecurityStatus: "Broken by Shor's (0-bit)",
    descriptionVi: "Cực kỳ nhỏ gọn nhưng chỉ cần ~2,330 logical qubits là bẻ gãy hoàn toàn khóa bí mật.",
    descriptionEn: "Extremely compact but breakable with ~2,330 logical qubits via Shor's discrete logarithm.",
  },
  {
    id: "ml_kem_768",
    name: "ML-KEM-768 (Kyber-768)",
    family: "Post-Quantum (NIST FIPS)",
    primitive: "KEM / Key Exchange",
    standard: "NIST FIPS 203 (2024)",
    underlyingHardProblem: "Module Learning with Errors (M-LWE trên Lattice)",
    publicKeyBytes: 1184,
    privateKeyBytes: 2400,
    ciphertextOrSigBytes: 1088,
    quantumSecurityStatus: "NIST Level 3 (192-bit Classical / Quantum Safe)",
    descriptionVi: "Chuẩn hóa bởi NIST 2024. Chống lại cả tấn công lượng tử và cổ điển nhờ độ khó bài toán mạng lưới mạng (Lattice).",
    descriptionEn: "NIST FIPS 203 standard. Secure against quantum & classical computers via lattice Module-LWE.",
  },
  {
    id: "ml_dsa_65",
    name: "ML-DSA-65 (Dilithium-3)",
    family: "Post-Quantum (NIST FIPS)",
    primitive: "Digital Signature",
    standard: "NIST FIPS 204 (2024)",
    underlyingHardProblem: "Module Short Integer Solution (M-SIS trên Lattice)",
    publicKeyBytes: 1952,
    privateKeyBytes: 4032,
    ciphertextOrSigBytes: 3309,
    quantumSecurityStatus: "NIST Level 3 (192-bit Classical / Quantum Safe)",
    descriptionVi: "Chữ ký số kháng lượng tử FIPS 204. Kích thước chữ ký 3.3 KB, cần nhiều gói tin TCP nhưng bảo mật tuyệt đối.",
    descriptionEn: "NIST FIPS 204 quantum-resistant signature. 3.3 KB signature size requires multiple TCP segments.",
  },
];

// TCP MTU Packet Fragmentation Modeler
export interface PacketFragmentationModel {
  mssBytes: number; // typically 1460 (1500 MTU - 40B IP/TCP header)
  tlsOverheadBytes: number; // ~300 bytes (TLS 1.3 ClientHello extensions, SNI, ALPN)
  availablePayloadBytes: number;
  packetCount: number;
  packets: {
    packetNumber: number;
    filledBytes: number;
    maxBytes: number;
    percent: number;
    isSpillover: boolean;
  }[];
}

export function calculatePacketFragmentation(
  payloadBytes: number,
  mssBytes = 1460,
  tlsOverheadBytes = 250
): PacketFragmentationModel {
  const availableFirstPacket = Math.max(100, mssBytes - tlsOverheadBytes);
  const remainingBytes = Math.max(0, payloadBytes - availableFirstPacket);
  const additionalPackets = Math.ceil(remainingBytes / mssBytes);
  const totalPackets = 1 + additionalPackets;

  const packets: PacketFragmentationModel["packets"] = [];

  // Packet 1
  const p1Filled = Math.min(payloadBytes, availableFirstPacket);
  packets.push({
    packetNumber: 1,
    filledBytes: p1Filled + tlsOverheadBytes,
    maxBytes: mssBytes,
    percent: Math.min(100, Math.round(((p1Filled + tlsOverheadBytes) / mssBytes) * 100)),
    isSpillover: false,
  });

  // Subsequent packets
  let left = remainingBytes;
  for (let i = 2; i <= totalPackets; i++) {
    const filled = Math.min(left, mssBytes);
    packets.push({
      packetNumber: i,
      filledBytes: filled,
      maxBytes: mssBytes,
      percent: Math.min(100, Math.round((filled / mssBytes) * 100)),
      isSpillover: true,
    });
    left -= filled;
  }

  return {
    mssBytes,
    tlsOverheadBytes,
    availablePayloadBytes: availableFirstPacket,
    packetCount: totalPackets,
    packets,
  };
}
