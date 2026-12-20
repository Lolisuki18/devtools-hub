import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    title: "Ước tính chi phí hàng tháng",
    intro: "Nhập mức dùng dự kiến để so sánh chi phí giữa các mô hình. Đầu vào mặc định lấy từ số token của văn bản ở trên.",
    inputTokens: "Token đầu vào / lượt",
    outputTokens: "Token đầu ra / lượt",
    requestsPerDay: "Số lượt gọi / ngày",
    cachedShare: "Phần đầu vào được cache (%)",
    cacheWriteShare: "Phần đầu vào ghi vào cache (%)",
    model: "Mô hình",
    perRequest: "Mỗi lượt",
    perDay: "Mỗi ngày",
    perMonth: "Mỗi tháng (30 ngày)",
    note: "Giá theo bảng của công cụ, có thể đã đổi: hãy đối chiếu với trang giá của nhà cung cấp trước khi quyết định. Mô hình không có giá cache thì bỏ qua phần cache; phí ghi cache chỉ áp cho mô hình có công bố (Gemini 4 từ 12/1/2027).",
    cheapest: "Rẻ nhất",
    pricesChecked: "Giá kiểm tra ngày {date}. Prompt dài hơn ngưỡng của nhà cung cấp được tính theo giá cao hơn.",
  },
  {
    title: "Monthly cost estimate",
    intro: "Enter your expected usage to compare cost across models. Input defaults to the token count of the text above.",
    inputTokens: "Input tokens / request",
    outputTokens: "Output tokens / request",
    requestsPerDay: "Requests / day",
    cachedShare: "Share of input served from cache (%)",
    cacheWriteShare: "Share of input written to cache (%)",
    model: "Model",
    perRequest: "Per request",
    perDay: "Per day",
    perMonth: "Per month (30 days)",
    note: "Prices come from this tool's table and may have changed: check the provider's pricing page before deciding. Models without a cached price ignore the cache share; the cache-write fee applies only to models that publish one (Gemini 4 from 2027-01-12).",
    cheapest: "Cheapest",
    pricesChecked: "Prices checked on {date}. Prompts longer than the provider's threshold are billed at the higher rate.",
  }
);
