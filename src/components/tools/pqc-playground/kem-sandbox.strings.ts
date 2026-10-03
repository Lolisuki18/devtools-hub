import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    nistStandardizedPostQuantumKey: "Cơ chế đóng gói khóa kháng lượng tử chuẩn hóa bởi NIST (2024), thay thế cho RSA và ECDH trong TLS 1.3",
    generateKeypair: "Tạo cặp khóa mới (KeyGen)",
    noMlKemKeypairGenerated: "Chưa có cặp khóa ML-KEM nào được tạo",
    clickGenerateKeypairToCompute: "Bấm vào 'Tạo cặp khóa mới' để khởi tạo cặp khóa ML-KEM-768 (1,184 bytes Public Key và 2,400 bytes Secret Key) hoàn toàn trong RAM trình duyệt của bạn.",
    startKeygen: "Bắt đầu KeyGen",
    step1AliceSKeypair: "Bước 1: Cặp khóa của Alice (Key Generation)",
    step2BobEncapsulatesShared: "Bước 2: Bob Đóng gói Khóa (Encapsulation)",
    bobTakesAliceSPublic: "Bob nhận Public Key của Alice và chạy thuật toán Encapsulate. Quá trình này sinh ra một Khóa bí mật chung (32 bytes) và bản mã Ciphertext (1,088 bytes) để gửi ngược lại cho Alice qua mạng.",
    bobRunEncapsulate: "Bob: Thực hiện Đóng gói (Encapsulate)",
    sentOverNetwork: "Gửi qua mạng",
    step3AliceDecapsulatesShared: "Bước 3: Alice Mở gói Khóa (Decapsulation)",
    aliceReceivesTheCiphertextAnd: "Alice nhận Ciphertext từ Bob và dùng Secret Key của mình để giải mã (Decapsulate). Nếu thuật toán chính xác, Alice sẽ trích xuất được đúng Khóa bí mật mà Bob đã tạo.",
    aliceRunDecapsulate: "Alice: Thực hiện Mở gói (Decapsulate)",
    text100IdenticalSharedSecretEstablished: "Xác thực Khóa Bí mật Trùng khớp 100%! (Key Agreement Proven)",
    aliceBobNowHoldIdentical: "Alice và Bob đã thiết lập thành công khóa đối xứng 256-bit kháng lượng tử (AES-256-GCM) mà không bao giờ gửi khóa này qua đường truyền công khai.",
  },
  {
    nistStandardizedPostQuantumKey: "NIST-standardized post-quantum key encapsulation replacing RSA and ECDH in modern TLS 1.3 handshakes",
    generateKeypair: "Generate Keypair",
    noMlKemKeypairGenerated: "No ML-KEM keypair generated yet",
    clickGenerateKeypairToCompute: "Click 'Generate Keypair' to compute an ML-KEM-768 keypair (1,184 bytes Public Key and 2,400 bytes Secret Key) 100% inside your browser RAM.",
    startKeygen: "Start KeyGen",
    step1AliceSKeypair: "Step 1: Alice's Keypair (Key Generation)",
    step2BobEncapsulatesShared: "Step 2: Bob Encapsulates Shared Secret",
    bobTakesAliceSPublic: "Bob takes Alice's Public Key and computes Encapsulate(). This derives a 32-byte Shared Secret and a 1,088-byte Ciphertext to send back to Alice over untrusted networks.",
    bobRunEncapsulate: "Bob: Run Encapsulate()",
    sentOverNetwork: "Sent over network",
    step3AliceDecapsulatesShared: "Step 3: Alice Decapsulates Shared Secret",
    aliceReceivesTheCiphertextAnd: "Alice receives the Ciphertext and uses her Secret Key to run Decapsulate(). If successful, Alice derives the exact identical 256-bit key Bob generated.",
    aliceRunDecapsulate: "Alice: Run Decapsulate()",
    text100IdenticalSharedSecretEstablished: "100% Identical Shared Secret Established!",
    aliceBobNowHoldIdentical: "Alice & Bob now hold identical 256-bit symmetric keys for AES-256-GCM without exposing the key on the wire.",
  }
);
