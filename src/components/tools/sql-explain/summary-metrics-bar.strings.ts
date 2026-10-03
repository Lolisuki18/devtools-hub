import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    executionTime: "Thời gian chạy",
    slow: "Chậm",
    medium: "Trung bình",
    fast: "Nhanh",
    planning: "Lập kế hoạch: ",
    estimatedCost: "Tổng chi phí (Cost)",
    nodes: "nút",
    postgresqlPlannerUnits: "Ước lượng của Optimizer",
    cacheHitRatio: "Trúng Cache (RAM)",
    topBottleneck: "Điểm nghẽn lớn nhất",
    issues: "lỗi",
    noBottleneck: "Kế hoạch tối ưu",
    clickToViewAdvice: "Nhấp để xem gợi ý tối ưu",
  },
  {
    executionTime: "Execution Time",
    slow: "Slow",
    medium: "Medium",
    fast: "Fast",
    planning: "Planning: ",
    estimatedCost: "Estimated Cost",
    nodes: "nodes",
    postgresqlPlannerUnits: "PostgreSQL planner units",
    cacheHitRatio: "Cache Hit Ratio",
    topBottleneck: "Top Bottleneck",
    issues: "issues",
    noBottleneck: "No bottleneck",
    clickToViewAdvice: "Click to view advice",
  }
);
