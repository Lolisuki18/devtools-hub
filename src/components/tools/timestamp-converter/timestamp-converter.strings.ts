import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    title: "Chuyển đổi Unix Timestamp",
    description: "Đổi timestamp (giây/mili giây/micro giây) sang ngày giờ và ngược lại, theo múi giờ bạn chọn.",
    nowLabel: "Hiện tại",
    useNow: "Dùng thời điểm hiện tại",
    tzLabel: "Múi giờ",
    toDate: "Timestamp → Ngày giờ",
    toStamp: "Ngày giờ → Timestamp",
    inputPlaceholder: "Dán timestamp hoặc chuỗi ngày (ISO 8601...)",
    detected: "Nhận dạng",
    seconds: "Giây (s)",
    milliseconds: "Mili giây (ms)",
    inTz: "Theo múi giờ đã chọn",
    relative: "Tương đối",
    wallLabel: "Chọn ngày giờ (theo múi giờ đã chọn)",
  },
  {
    title: "Unix Timestamp Converter",
    description: "Convert Unix timestamps (seconds/ms/µs) to dates and back, in the timezone you choose.",
    nowLabel: "Current time",
    useNow: "Use current time",
    tzLabel: "Timezone",
    toDate: "Timestamp → Date",
    toStamp: "Date → Timestamp",
    inputPlaceholder: "Paste a timestamp or a date string (ISO 8601...)",
    detected: "Detected",
    seconds: "Seconds (s)",
    milliseconds: "Milliseconds (ms)",
    inTz: "In selected timezone",
    relative: "Relative",
    wallLabel: "Pick date & time (in selected timezone)",
  }
);
