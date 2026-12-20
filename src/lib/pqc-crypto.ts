// ML-KEM / ML-DSA operations. Kept apart from pqc-utils so the noble library is only downloaded when a sandbox opens.
import { ml_kem768 } from "@noble/post-quantum/ml-kem.js";
import { ml_dsa65 } from "@noble/post-quantum/ml-dsa.js";
import { bytesToBase64, bytesToHex } from "./pqc-utils";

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
