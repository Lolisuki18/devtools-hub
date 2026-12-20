# Verdbench - tóm tắt kỹ thuật để luật sư xem (Luật 91/2025/QH15, Nghị định 356/2025/NĐ-CP)

Đây là bản mô tả **sự thật kỹ thuật** của website, rút ra từ mã nguồn và từ lần chạy kiểm tra ngày 2026-12-20 (commit 9d311c5 cộng các thay đổi chưa commit). Đây **không phải ý kiến pháp lý**. Mục đích: để luật sư không phải tự đọc mã mà vẫn trả lời được câu hỏi "site này có phải xử lý dữ liệu cá nhân không, và cần làm gì?".

## 1. Site là gì
- Verdbench: bộ công cụ cho lập trình viên (định dạng JSON, regex, JWT, cron, v.v.), 62 trang công cụ, song ngữ Việt/Anh.
- Chạy trong trình duyệt của người dùng. Không có tài khoản, không có đăng nhập, không có thanh toán, không bán gì.
- Người vận hành: cá nhân Lê Nguyễn An Ninh (không có pháp nhân, mã số thuế hay địa chỉ đăng ký được ghi trên site). Liên hệ: Telegram @LOLISUKI18.
- Đối tượng truy cập dự kiến: Việt Nam.

## 2. Dữ liệu đi đâu
| Dữ liệu | Có rời khỏi trình duyệt không | Ghi chú |
|---|---|---|
| Nội dung người dùng nhập vào công cụ (JSON, token, văn bản, khóa...) | Không | Xử lý bằng JavaScript tại máy người dùng. Trang `/verify-privacy` cho phép tự kiểm chứng. Đã đo: 0 yêu cầu tới máy chủ bên thứ ba trên 7 trang đại diện |
| Trạng thái công cụ, danh sách yêu thích, lịch sử nhập (tối đa 10 mục mỗi công cụ, tắt/xóa được; không lưu với 4 công cụ nhạy cảm: hmac-generator, password-generator, pem-decoder, env-json-converter; JWT không lưu) | Không | Lưu trong `localStorage` của trình duyệt, khóa tiền tố `devtools-hub-state:`; có nút xóa |
| Cookie | Gửi kèm yêu cầu tới chính site | Chỉ một cookie: `sidebar_state`, bên thứ nhất, 1 năm, SameSite=Lax, ghi nhớ thanh bên đóng/mở, không định danh người dùng. Đã đo sau khi mở 7 trang: không có cookie nào khác |
| Nhật ký lỗi | Chỉ khi người dùng tự sao chép và gửi | Ghi trong trình duyệt; nút "Sao chép và mở Telegram". Có tùy chọn gửi tới một endpoint do chủ site cấu hình (`NEXT_PUBLIC_ERROR_REPORT_URL`), hiện **tắt** |
| Địa chỉ IP, nhật ký truy cập | Phía máy chủ/CDN nơi site được triển khai | Chưa xác định nơi triển khai và cấu hình log; cần chủ site điền (xem mục 5) |

## 3. Bên thứ ba
- Quảng cáo, phân tích, pixel: **không có** trong bản production. Mã tích hợp Google Analytics và AdSense tồn tại nhưng chỉ bật khi đặt `NEXT_PUBLIC_GA_MEASUREMENT_ID` / `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID`; hiện không đặt.
- Hai công cụ tải tệp từ bên thứ ba **khi người dùng mở chúng**: Trích xuất chữ từ ảnh (OCR) tải dữ liệu từ jsDelivr và projectnaptha.com; Embeddings & So sánh Cosine tải mô hình từ Hugging Face. Các máy chủ này thấy IP người dùng như mọi lần tải tệp. Nội dung/ảnh người dùng không được gửi đi. Chính sách bảo mật đã nêu điều này (mục 3).
- Phông chữ: `next/font/google`, được tải về lúc build và phục vụ từ chính site.

## 4. Các câu hỏi đề nghị luật sư trả lời
1. Với mô hình trên (không thu thập dữ liệu cá nhân qua form, một cookie giao diện, nhật ký máy chủ), site có là "xử lý dữ liệu cá nhân" theo Luật 91/2025 không? Nếu có, nghĩa vụ nào áp dụng cho cá nhân vận hành (thông báo, căn cứ pháp lý, đánh giá tác động)?
2. Cookie `sidebar_state` có cần xin đồng ý trước không, hay thuộc nhóm thiết yếu/chức năng?
3. IP người dùng bị OCR/Embeddings gửi tới jsDelivr, projectnaptha.com, Hugging Face (ngoài Việt Nam): có phải "chuyển dữ liệu cá nhân ra nước ngoài" không? Chỉ dẫn hiện tại là thông báo trong chính sách; đủ chưa?
4. Chính sách bảo mật và Điều khoản hiện tại có đủ nội dung bắt buộc không, và có cần ghi thêm địa chỉ/giấy tờ của người vận hành không (hiện chỉ có tên và Telegram)?
5. Khi sau này bật quảng cáo (AdSense) hoặc phân tích (GA): cần banner đồng ý, và các điều khoản về quảng cáo trực tuyến (Luật Quảng cáo 75/2025, Nghị định 342/2025) áp dụng thế nào cho một site cá nhân?
6. Các lời cam kết "dữ liệu không rời khỏi trình duyệt" trong trang Giới thiệu và Chính sách bảo mật có cần kèm điều kiện/giới hạn không (đã loại các từ "tuyệt đối" ở phần độ chính xác và quyền sở hữu)?

## 5. Chủ site cần điền trước khi gửi luật sư
- Nơi triển khai (Vercel, Cloudflare, VPS...) và quốc gia máy chủ: [Cần bổ sung]
- Máy chủ/CDN có ghi nhật ký truy cập (IP, user agent) không, giữ bao lâu: [Cần bổ sung]
- Có kế hoạch bật GA, AdSense hay báo cáo lỗi không và khi nào: [Cần bổ sung]

## 6. Tệp liên quan (để luật sư đối chiếu)
- Chính sách bảo mật: `src/app/privacy-policy/privacy-content.strings.ts`
- Điều khoản: `src/app/terms/terms-content.strings.ts`
- Trang tự kiểm chứng: `src/app/verify-privacy/`
- CSP (các máy chủ được phép): `next.config.ts`
- Kiểm thử tự động giữ các điều trên đúng: `e2e/launch.spec.ts`
