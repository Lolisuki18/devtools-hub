import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "Chuyển cơ số (Number Base Converter)",
  category: "Nhóm Mã hóa (Encoding)",
  overview:
    "Đổi một số nguyên giữa nhị phân, bát phân, thập phân, thập lục phân và bất kỳ cơ số nào từ 2 đến 36. Công cụ dùng số nguyên lớn tùy ý (BigInt) nên không mất độ chính xác với số vượt 2^53, ví dụ ID 64 bit, hash hay khóa. Có thêm dạng bù hai và công cụ đọc mẫu bit như số có dấu, hữu ích khi gỡ lỗi cờ bit, quyền tệp, mặt nạ mạng hoặc dữ liệu nhị phân.",
  features: [
    {
      title: "Chính xác với số rất lớn",
      description:
        "Không dùng số thực của JavaScript nên 2^64 hay một số 30 chữ số vẫn đổi đúng từng chữ số, và đổi ngược lại ra đúng giá trị ban đầu.",
    },
    {
      title: "Nhận tiền tố và dấu phân cách",
      description:
        "Gõ `0xff`, `0b1010` hoặc `0o17` thì cơ số được nhận từ tiền tố. Dấu gạch dưới và dấu cách (như `1111_0000` hay `1 000 000`) được bỏ qua, và có thể thêm dấu âm.",
    },
    {
      title: "Bù hai và đọc mẫu bit có dấu",
      description:
        "Hiện dạng bù hai ở độ rộng nhỏ nhất (8, 16, 32 hoặc 64 bit) chứa được giá trị. Ở chiều ngược lại, dán mẫu hex như `ff` và chọn độ rộng để biết nó là -1 ở 8 bit hay 255 ở 16 bit.",
    },
  ],
  cheatsheet: {
    title: "Giá trị hay gặp",
    description: "Một vài mốc để đối chiếu nhanh:",
    headers: ["Thập phân", "Hex", "Nhị phân", "Ý nghĩa"],
    rows: [
      ["255", "ff", "1111 1111", "Giá trị lớn nhất của 1 byte không dấu"],
      ["-1", "ff (8 bit)", "1111 1111", "Bù hai của 1 ở 8 bit"],
      ["493", "1ed", "1 1110 1101", "Quyền tệp 0755 (bát phân)"],
      ["2147483647", "7fffffff", "…", "INT32_MAX"],
      ["9007199254740991", "1fffffffffffff", "…", "Number.MAX_SAFE_INTEGER của JavaScript"],
    ],
  },
  faqs: [
    {
      question: "Vì sao không hỗ trợ số thập phân (có dấu phẩy)?",
      answer:
        "Công cụ này chỉ dành cho số nguyên, vì phần lẻ không có biểu diễn hữu hạn như nhau ở mọi cơ số (0.1 thập phân là số tuần hoàn ở nhị phân). Để xem cách số thực được lưu, hãy dùng định dạng IEEE 754 chuyên dụng.",
    },
    {
      question: "Bù hai là gì và vì sao -1 là ff?",
      answer:
        "Bù hai là cách máy tính lưu số nguyên có dấu: số âm -n được lưu là 2^w - n với w là số bit. Ở 8 bit, -1 là 256 - 1 = 255 = ff. Cùng một mẫu bit có thể là 255 hay -1 tùy bạn coi nó có dấu hay không, nên công cụ cho đọc cả hai cách.",
    },
    {
      question: "Cơ số 36 dùng ký tự nào?",
      answer:
        "Các chữ số 0-9 rồi các chữ cái a-z (a là 10, z là 35), không phân biệt hoa thường khi nhập. Cơ số 36 thường dùng để rút gọn ID số thành chuỗi ngắn.",
    },
  ],
};
