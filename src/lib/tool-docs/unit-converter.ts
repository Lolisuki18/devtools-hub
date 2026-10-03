import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Đổi số, dung lượng & màu (Unit Converter)",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "Ba phép đổi lặp đi lặp lại trong lập trình gom vào một công cụ: đổi hệ cơ số (nhị phân, bát phân, thập phân, thập lục phân), đổi đơn vị dung lượng (KB so với KiB) và đổi định dạng màu (HEX, RGB, HSL, OKLCH). Số nguyên được xử lý bằng `BigInt` nên không mất độ chính xác với giá trị lớn hơn 2^53; dung lượng được tính bằng số học nguyên nên không dính lỗi dấu phẩy động; màu OKLCH tính theo ma trận OKLab chuẩn của Björn Ottosson — định dạng màu cảm nhận đồng đều mà CSS hiện đại đã hỗ trợ.",
    features: [
      {
        title: "Hệ cơ số với số nguyên lớn",
        description:
          "Nhập ở bất kỳ hệ nào (BIN/OCT/DEC/HEX, chấp nhận tiền tố 0x, 0b, 0o, dấu âm và dấu gạch dưới), xem ngay cả bốn dạng cùng độ dài bit — chính xác với cả giá trị 64-bit trở lên.",
      },
      {
        title: "Dung lượng SI và IEC song song",
        description:
          "1 GB = 1000 MB còn 1 GiB = 1024 MiB. Bảng hiển thị đồng thời hai hệ để bạn thấy ngay vì sao ổ \"512 GB\" chỉ cho hệ điều hành khoảng 476 GiB; kết quả làm tròn tới 6 chữ số thập phân.",
      },
      {
        title: "Màu qua HEX, RGB, HSL và OKLCH",
        description:
          "Dán bất kỳ định dạng nào (kể cả `oklch(62.8% 0.2577 29.23)` hay tên màu CSS như `rebeccapurple`) và nhận lại cả bốn dạng, kèm ô xem trước màu và nút sao chép.",
      },
    ],
    cheatsheet: {
      title: "SI và IEC: hai cách đếm dung lượng",
      description: "Tiền tố nhị phân (IEC) dùng luỹ thừa của 1024 để tránh nhầm với tiền tố thập phân (SI):",
      headers: ["Đơn vị SI", "Giá trị", "Đơn vị IEC", "Giá trị"],
      rows: [
        ["KB", "1 000 B", "KiB", "1 024 B"],
        ["MB", "1 000 000 B", "MiB", "1 048 576 B"],
        ["GB", "10^9 B", "GiB", "1 073 741 824 B"],
        ["TB", "10^12 B", "TiB", "1 099 511 627 776 B"],
      ],
    },
    faqs: [
      {
        question: "Vì sao dùng BigInt thay vì Number cho đổi cơ số?",
        answer:
          "Number của JavaScript là số thực 64-bit nên chỉ biểu diễn chính xác số nguyên tới 2^53. Với giá trị lớn hơn (ID 64-bit, hash, địa chỉ bộ nhớ), Number làm tròn âm thầm. BigInt cho kết quả chính xác với số nguyên lớn tuỳ ý.",
      },
      {
        question: "OKLCH khác HSL ở điểm nào và vì sao nên dùng?",
        answer:
          "HSL không cảm nhận đồng đều: hai màu cùng độ sáng L trong HSL có thể trông sáng tối rất khác nhau (vàng so với xanh dương). OKLCH có độ sáng cảm nhận đồng đều nên tạo bảng màu và gradient mượt hơn, và đã được CSS Color Level 4 hỗ trợ, Tailwind v4 cũng dùng nó cho bảng màu mặc định.",
      },
      {
        question: "Vì sao màu OKLCH chuyển lại có thể lệch 1 đơn vị RGB?",
        answer:
          "Phép biến đổi qua OKLCH làm tròn hệ số nên khi quy về RGB 8-bit có thể lệch ±1. Màu nằm ngoài gam sRGB (độ bão hoà quá cao) sẽ bị cắt về giá trị biên gần nhất.",
      },
    ],
  };
