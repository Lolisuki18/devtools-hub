import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "Post-Quantum Cryptography Playground",
  category: "Security",
  overview:
    "The rapid progress toward a cryptographically relevant quantum computer (CRQC) threatens to undermine the foundation of global information security. With Shor's algorithm, classical public-key algorithms such as RSA, Diffie-Hellman and elliptic-curve cryptography (ECC) can be broken in polynomial time. To respond, the US National Institute of Standards and Technology (NIST) formally standardised post-quantum cryptography (PQC) in 2024: FIPS 203 (ML-KEM / Kyber), FIPS 204 (ML-DSA / Dilithium) and FIPS 205 (SLH-DSA). This tool offers a 100% in-browser interactive lab where security engineers and developers can generate keys, encapsulate shared secrets, sign data and analyse the impact of TCP MTU packet fragmentation in the post-quantum world.",
  features: [
    {
      title: "NIST FIPS 203 key encapsulation (ML-KEM-768 / Kyber)",
      description:
        "Generate a lattice-based (module-LWE) key pair and run the encapsulate and decapsulate steps to agree on a secure 256-bit symmetric key without sending the raw key over the network.",
    },
    {
      title: "NIST FIPS 204 post-quantum signatures (ML-DSA-65 / Dilithium)",
      description:
        "Create a quantum-resistant digital signature for text or an authentication token, verify integrity and simulate a tampering attack to check the verification mechanism.",
    },
    {
      title: "Size comparison matrix: classical vs post-quantum",
      description:
        "A visual comparison of key and ciphertext/signature sizes among RSA-2048, ECC P-256 and ML-KEM/ML-DSA, showing the engineering trade-off between quantum safety and bandwidth.",
    },
    {
      title: "TCP MTU fragmentation simulation (1,500-byte limit)",
      description:
        "Models sending PQC keys over a network protocol, showing how a PQC key spills across 2-3 TCP packets and analysing the risk to TLS 1.3 handshake latency and packet loss over UDP/QUIC.",
    },
    {
      title: "'Harvest Now, Decrypt Later' (HNDL) threat warning",
      description:
        "Explains the risk of adversaries collecting today's encrypted traffic to decrypt it in the future, along with a migration roadmap to post-quantum cryptography from now to 2035.",
    },
  ],
  cheatsheet: {
    title: "Classical and post-quantum algorithm specifications",
    description:
      "Core parameters compared between cryptosystems before and after the quantum computing era:",
    headers: [
      "Algorithm",
      "Standard",
      "Underlying problem",
      "Public key",
      "Ciphertext / signature",
      "Quantum security",
    ],
    rows: [
      [
        "RSA-2048",
        "PKCS #1 / RFC 8017",
        "Integer factorization",
        "256 bytes",
        "256 bytes",
        "Completely broken by Shor (0-bit)",
      ],
      [
        "ECC P-256",
        "SEC 2 / FIPS 186-4",
        "Elliptic-curve discrete logarithm (ECDLP)",
        "65 bytes",
        "64 bytes",
        "Completely broken by Shor (0-bit)",
      ],
      [
        "ML-KEM-768 (Kyber)",
        "NIST FIPS 203 (2024)",
        "Module Learning with Errors (M-LWE on lattices)",
        "1,184 bytes",
        "1,088 bytes",
        "NIST Level 3 (quantum-resistant)",
      ],
      [
        "ML-DSA-65 (Dilithium)",
        "NIST FIPS 204 (2024)",
        "Module Short Integer Solution (M-SIS on lattices)",
        "1,952 bytes",
        "3,309 bytes",
        "NIST Level 3 (quantum-resistant)",
      ],
      [
        "SLH-DSA-SHA2-128f (SPHINCS+)",
        "NIST FIPS 205 (2024)",
        "Stateless hash-based signatures",
        "32 bytes",
        "~17,088 bytes",
        "NIST Level 1 (conservative, not lattice-dependent)",
      ],
    ],
  },
  faqs: [
    {
      question: "How dangerous is the 'Harvest Now, Decrypt Later' (HNDL) threat?",
      answer:
        "HNDL is a strategy that many experts believe intelligence agencies and attackers are already carrying out: they intercept and store encrypted network traffic (military, financial, medical records, trade secrets). Although RSA-2048 and ECC keys cannot be broken by classical computers now, in 10-15 years, once quantum computers have enough qubits, all that stored data could be decrypted in bulk. Data that must stay secret for 20-50 years is at risk of exposure unless protected with PQC starting now.",
    },
    {
      question: "How does Shor's algorithm break RSA and ECC?",
      answer:
        "Shor's algorithm (invented by Peter Shor in 1994) uses the quantum Fourier transform to find the period of a function in polynomial time, O(log³ N). RSA's security rests on how hard it is to factor a huge integer into two primes, and ECC's on the discrete-logarithm problem over elliptic curves. Classical computers would need an infeasible amount of time for these problems, while a large enough quantum computer running Shor's algorithm could solve them in polynomial time.",
    },
    {
      question: "Why is lattice-based cryptography safe against quantum computers?",
      answer:
        "Lattice cryptography rests on geometric problems in high-dimensional space (hundreds to thousands of dimensions), notably the Shortest Vector Problem (SVP) and Learning With Errors (LWE). In that space the mathematical structure lacks the simple periodicity of finite groups or elliptic curves, so Shor's algorithm is powerless. No quantum algorithm is currently known that solves these lattice problems in polynomial time.",
    },
    {
      question: "How do large PQC keys affect networks and the TLS 1.3 protocol?",
      answer:
        "ML-KEM-768's public key and ciphertext are 1,184 and 1,088 bytes, roughly 18 times larger than ECC P-256 (65 bytes). Adding packet headers and TLS 1.3 extensions, the ClientHello exceeds the standard Ethernet MTU (1,500 bytes) and TCP MSS (1,460 bytes). That can force the message to fragment into 2 or 3 TCP packets, raising the risk of loss over UDP (such as QUIC / HTTP/3), increasing handshake latency and possibly getting blocked by outdated middleboxes.",
    },
    {
      question: "What is hybrid key exchange and why do Chrome and Firefox use it?",
      answer:
        "During the current transition, cryptographers use a hybrid scheme, typically 'X25519 + ML-KEM-768'. Both sides agree on keys with both algorithms in parallel and combine the two secrets with a key derivation function (KDF). If one algorithm is later found to have a mathematical weakness, the connection stays protected by the other, giving the proven reliability of classical cryptography together with PQC's quantum defence.",
    },
  ],
};
