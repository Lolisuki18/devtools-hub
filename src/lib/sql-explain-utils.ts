// PostgreSQL EXPLAIN ANALYZE Types, Parser & Analyzer

export interface BufferStats {
  sharedHit: number;
  sharedRead: number;
  sharedDirtied: number;
  sharedWritten: number;
  tempRead: number;
  tempWritten: number;
  localHit: number;
  localRead: number;
  hitRatio: number; // 0 to 100%
}

export interface PlanIssue {
  type: "critical" | "warning" | "info";
  /** Resolved by render layer */
  title: string;
  description: string;
  recommendation: string;
  /** Bilingual raw fields */
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  descriptionEn: string;
  recommendationVi: string;
  recommendationEn: string;
}

export interface ExplainNode {
  id: string;
  nodeType: string;
  relationName?: string;
  schema?: string;
  alias?: string;
  indexName?: string;
  indexCond?: string;
  filter?: string;
  rowsRemovedByFilter?: number;
  hashCond?: string;
  joinType?: string;
  sortKey?: string[];
  sortMethod?: string;
  sortSpaceUsed?: number;
  sortSpaceType?: string;

  // Costs
  startupCost: number;
  totalCost: number;
  planRows: number;
  planWidth: number;

  // Actual timings (ANALYZE)
  actualStartupTime?: number;
  actualTotalTime?: number;
  actualRows?: number;
  actualLoops?: number;

  // Computed metrics
  exclusiveTime: number; // time spent in this node alone (excluding subplans)
  inclusiveTime: number; // total time including subplans
  percentOfTotal: number; // percentage of total query runtime
  isBottleneck: boolean; // > 30% of total runtime
  estimationFactor: number; // actualRows / planRows (e.g. 10x or 0.1x)
  isStaleStats: boolean; // estimationFactor > 5 or < 0.2

  // Buffers
  buffers?: BufferStats;

  // Tree
  children: ExplainNode[];
  depth: number;
  issues: PlanIssue[];
}

export interface ExplainSummary {
  totalExecutionTime: number; // ms
  planningTime: number; // ms
  totalCost: number;
  overallCacheHitRatio: number; // %
  totalNodes: number;
  primaryBottleneck?: ExplainNode;
  criticalIssuesCount: number;
  warningIssuesCount: number;
  allIssues: { node: ExplainNode; issue: PlanIssue }[];
}

export interface ParsedExplainResult {
  rootNode: ExplainNode;
  summary: ExplainSummary;
}

// Helper: Calculate buffer hit ratio
export function calculateHitRatio(hit: number, read: number): number {
  const total = hit + read;
  if (total <= 0) return 100;
  return Math.round((hit / total) * 1000) / 10;
}

// Analyze node and children to flag bottlenecks & optimization opportunities
function analyzeNode(
  node: ExplainNode,
  totalQueryTime: number
): void {
  const issues: PlanIssue[] = [];

  // 1. Primary Runtime Bottleneck (> 30% of query time)
  if (totalQueryTime > 0 && node.percentOfTotal >= 30) {
    node.isBottleneck = true;
    const _titleVi1 = `Điểm nghẽn chính (${node.percentOfTotal.toFixed(1)}% thời gian thực thi)`;
    const _titleEn1 = `Primary Bottleneck (${node.percentOfTotal.toFixed(1)}% of total runtime)`;
    const _descVi1 = `Thao tác này chiếm ${node.exclusiveTime.toFixed(2)} ms trên tổng số ${totalQueryTime.toFixed(2)} ms của toàn bộ câu truy vấn.`;
    const _descEn1 = `This operation takes ${node.exclusiveTime.toFixed(2)} ms out of ${totalQueryTime.toFixed(2)} ms total query time.`;
    const _recVi1 = "Đây là vị trí đầu tiên cần tập trung tối ưu hóa chỉ mục (Index) hoặc cấu trúc câu lệnh SQL.";
    const _recEn1 = "This is the primary target for optimization. Add or improve an Index, or restructure the SQL query.";
    issues.push({ type: "critical", title: _titleVi1, description: _descVi1, recommendation: _recVi1, titleVi: _titleVi1, titleEn: _titleEn1, descriptionVi: _descVi1, descriptionEn: _descEn1, recommendationVi: _recVi1, recommendationEn: _recEn1 });
  }

  // 2. Sequential Scan on Large Table
  if (
    node.nodeType === "Seq Scan" &&
    ((node.actualRows && node.actualRows > 2000) ||
      (node.rowsRemovedByFilter && node.rowsRemovedByFilter > 2000) ||
      node.totalCost > 500)
  ) {
    const _relName2 = node.relationName || "table";
    const _titleVi2 = `Quét toàn bộ bảng (Seq Scan) trên '${_relName2}'`;
    const _titleEn2 = `Full Table Scan (Seq Scan) on '${_relName2}'`;
    const _descVi2 = `Hệ cơ sở dữ liệu phải duyệt qua từng bản ghi của bảng thay vì dùng chỉ mục B-Tree. ${node.rowsRemovedByFilter ? `Có tới ${node.rowsRemovedByFilter.toLocaleString("en-US")} dòng bị loại bỏ bởi Filter!` : ""}`;
    const _descEn2 = `The database must scan every row instead of using a B-Tree index. ${node.rowsRemovedByFilter ? `${node.rowsRemovedByFilter.toLocaleString("en-US")} rows were discarded by the Filter!` : ""}`;
    const _recVi2 = node.filter ? `Tạo chỉ mục (Index) trên các cột tham gia mệnh đề Filter: ${node.filter}.` : `Tạo Index trên các cột tìm kiếm hoặc khóa ngoại liên quan của bảng '${_relName2}'.`;
    const _recEn2 = node.filter ? `Create an index on the columns in the Filter clause: ${node.filter}.` : `Create an index on the search columns or foreign keys of table '${_relName2}'.`;
    issues.push({ type: "critical", title: _titleVi2, description: _descVi2, recommendation: _recVi2, titleVi: _titleVi2, titleEn: _titleEn2, descriptionVi: _descVi2, descriptionEn: _descEn2, recommendationVi: _recVi2, recommendationEn: _recEn2 });
  }

  // 3. Stale Statistics (Actual Rows vastly different from Planned Rows)
  if (node.isStaleStats && node.actualRows !== undefined && node.planRows > 0) {
    const _titleVi3 = "Số liệu thống kê cũ (Stale Statistics / Bad Estimation)";
    const _titleEn3 = "Stale Statistics / Bad Row Estimation";
    const _descVi3 = `Bộ lập lịch ước lượng ${node.planRows.toLocaleString("en-US")} dòng nhưng thực tế trả về ${node.actualRows!.toLocaleString("en-US")} dòng (chênh lệch ${node.estimationFactor.toFixed(1)}x).`;
    const _descEn3 = `Planner estimated ${node.planRows.toLocaleString("en-US")} rows but actual was ${node.actualRows!.toLocaleString("en-US")} rows (${node.estimationFactor.toFixed(1)}x off).`;
    const _recVi3 = `Chạy lệnh \`ANALYZE ${node.relationName || "ten_bang"};\` để cập nhật bảng thống kê pg_statistic, giúp Optimizer chọn giải thuật Join hoặc Scan chính xác.`;
    const _recEn3 = `Run \`ANALYZE ${node.relationName || "table_name"};\` to refresh pg_statistic so the Optimizer can choose the correct Join and Scan strategies.`;
    issues.push({ type: "warning", title: _titleVi3, description: _descVi3, recommendation: _recVi3, titleVi: _titleVi3, titleEn: _titleEn3, descriptionVi: _descVi3, descriptionEn: _descEn3, recommendationVi: _recVi3, recommendationEn: _recEn3 });
  }

  // 4. Rows Removed by Filter > 70% of scanned rows
  if (
    node.rowsRemovedByFilter &&
    node.actualRows !== undefined &&
    node.rowsRemovedByFilter > 1000 &&
    node.rowsRemovedByFilter > node.actualRows * 3
  ) {
    const _titleVi4 = `Lãng phí I/O: ${node.rowsRemovedByFilter!.toLocaleString("en-US")} dòng bị loại bỏ bởi Filter`;
    const _titleEn4 = `I/O Waste: ${node.rowsRemovedByFilter!.toLocaleString("en-US")} rows removed by Filter`;
    const _descVi4 = "PostgreSQL đã đọc nhiều dòng từ đĩa/RAM nhưng sau đó phải lọc bỏ hầu hết dữ liệu.";
    const _descEn4 = "PostgreSQL read many rows from disk/RAM but then discarded most of them during Filter evaluation.";
    const _recVi4 = "Cân nhắc tạo Composite Index hoặc Partial Index (chỉ mục có điều kiện WHERE) để chỉ đọc đúng dữ liệu thỏa mãn.";
    const _recEn4 = "Consider creating a Composite Index or Partial Index (with a WHERE clause) to read only the qualifying rows.";
    issues.push({ type: "warning", title: _titleVi4, description: _descVi4, recommendation: _recVi4, titleVi: _titleVi4, titleEn: _titleEn4, descriptionVi: _descVi4, descriptionEn: _descEn4, recommendationVi: _recVi4, recommendationEn: _recEn4 });
  }

  // 5. Disk Spill in Sort or Hash
  if (
    node.sortSpaceType === "Disk" ||
    (node.sortMethod && node.sortMethod.toLowerCase().includes("external"))
  ) {
    const _titleVi5 = "Bộ nhớ tràn ra đĩa (Sort Spilled to Disk)";
    const _titleEn5 = "Sort Spilled to Disk (Memory Overflow)";
    const _descVi5 = `Thao tác sắp xếp vượt quá dung lượng \`work_mem\` (${node.sortSpaceUsed || 0} kB) và phải ghi tạm ra ổ đĩa, làm giảm hiệu năng nghiêm trọng.`;
    const _descEn5 = `Sort operation exceeded \`work_mem\` (${node.sortSpaceUsed || 0} kB) and spilled to disk, severely degrading performance.`;
    const _recVi5 = "Tăng biến cấu hình `SET work_mem = '64MB';` cho session truy vấn hoặc tạo Index sắp xếp sẵn theo Sort Key.";
    const _recEn5 = "Increase `SET work_mem = '64MB';` for the query session, or create a pre-sorted index matching the Sort Key.";
    issues.push({ type: "critical", title: _titleVi5, description: _descVi5, recommendation: _recVi5, titleVi: _titleVi5, titleEn: _titleEn5, descriptionVi: _descVi5, descriptionEn: _descEn5, recommendationVi: _recVi5, recommendationEn: _recEn5 });
  }

  // 6. Nested Loop with very high loops
  if (
    node.nodeType === "Nested Loop" &&
    node.actualLoops &&
    node.actualLoops > 1000 &&
    node.inclusiveTime > 50
  ) {
    const _titleVi6 = `Vòng lặp lồng nhau lớn (${node.actualLoops!.toLocaleString("en-US")} Loops)`;
    const _titleEn6 = `High Nested Loop Count (${node.actualLoops!.toLocaleString("en-US")} Loops)`;
    const _descVi6 = "Nhánh bên trong của Nested Loop bị gọi lặp lại hàng nghìn lần.";
    const _descEn6 = "The inner branch of the Nested Loop is being invoked thousands of times.";
    const _recVi6 = "Kiểm tra xem nhánh trong đã có Index trên khóa ngoại chưa, hoặc kiểm tra xem Optimizer có bị ép dùng Nested Loop thay vì Hash Join không.";
    const _recEn6 = "Check whether the inner branch has an index on the foreign key. Verify the Optimizer is not being forced to use Nested Loop instead of Hash Join.";
    issues.push({ type: "warning", title: _titleVi6, description: _descVi6, recommendation: _recVi6, titleVi: _titleVi6, titleEn: _titleEn6, descriptionVi: _descVi6, descriptionEn: _descEn6, recommendationVi: _recVi6, recommendationEn: _recEn6 });
  }

  // 7. Low Cache Hit Ratio
  if (node.buffers && node.buffers.hitRatio < 80 && (node.buffers.sharedRead > 100)) {
    const _titleVi7 = `Tỷ lệ trúng bộ nhớ đệm thấp (${node.buffers.hitRatio.toFixed(1)}%)`;
    const _titleEn7 = `Low Cache Hit Ratio (${node.buffers.hitRatio.toFixed(1)}%)`;
    const _descVi7 = `Thao tác phải đọc ${node.buffers.sharedRead.toLocaleString("en-US")} blocks vật lý từ ổ đĩa (I/O Disk).`;
    const _descEn7 = `Operation had to read ${node.buffers.sharedRead.toLocaleString("en-US")} physical blocks from disk (I/O).`;
    const _recVi7 = "Cân nhắc tăng `shared_buffers` trong cấu hình PostgreSQL hoặc giảm kích thước dữ liệu cần scan.";
    const _recEn7 = "Consider increasing `shared_buffers` in PostgreSQL configuration, or reduce the dataset size being scanned.";
    issues.push({ type: "warning", title: _titleVi7, description: _descVi7, recommendation: _recVi7, titleVi: _titleVi7, titleEn: _titleEn7, descriptionVi: _descVi7, descriptionEn: _descEn7, recommendationVi: _recVi7, recommendationEn: _recEn7 });
  }

  node.issues = issues;

  // Recurse children
  for (const child of node.children) {
    analyzeNode(child, totalQueryTime);
  }
}

// Compute inclusive, exclusive and percentages
function computeTimings(node: ExplainNode, totalQueryTime: number): void {
  const childrenInclusive = node.children.reduce(
    (sum, c) => sum + (c.inclusiveTime || 0),
    0
  );

  // If node has actual timing
  const totalNodeTime =
    node.actualTotalTime !== undefined
      ? (node.actualTotalTime * (node.actualLoops || 1))
      : 0;

  node.inclusiveTime = totalNodeTime;
  // Exclusive time is total node time minus child total times (clamped to 0)
  node.exclusiveTime = Math.max(0, totalNodeTime - childrenInclusive);

  if (totalQueryTime > 0) {
    node.percentOfTotal = Math.min(
      100,
      Math.round((node.exclusiveTime / totalQueryTime) * 1000) / 10
    );
  } else {
    node.percentOfTotal = 0;
  }

  // Recurse for children
  for (const child of node.children) {
    computeTimings(child, totalQueryTime);
  }
}

// Recursively traverse to collect all issues
function collectAllIssues(
  node: ExplainNode,
  acc: { node: ExplainNode; issue: PlanIssue }[]
) {
  for (const issue of node.issues) {
    acc.push({ node, issue });
  }
  for (const child of node.children) {
    collectAllIssues(child, acc);
  }
}

// Recursively find primary bottleneck node
function findBottleneckNode(node: ExplainNode): ExplainNode | undefined {
  let highestNode: ExplainNode = node;
  let maxExclusive = node.exclusiveTime;

  function traverse(n: ExplainNode) {
    if (n.exclusiveTime > maxExclusive) {
      maxExclusive = n.exclusiveTime;
      highestNode = n;
    }
    for (const c of n.children) {
      traverse(c);
    }
  }

  traverse(node);
  return highestNode.exclusiveTime > 0 ? highestNode : undefined;
}

// Recursively count total nodes
function countNodes(node: ExplainNode): number {
  return 1 + node.children.reduce((acc, c) => acc + countNodes(c), 0);
}

// Parse Raw JSON from PostgreSQL EXPLAIN (FORMAT JSON)
interface RawPlanNode {
  "Node Type"?: string;
  "Relation Name"?: string;
  Schema?: string;
  Alias?: string;
  "Index Name"?: string;
  "Index Cond"?: string;
  Filter?: string;
  "Hash Cond"?: string;
  "Join Type"?: string;
  "Sort Key"?: string[];
  "Sort Method"?: string;
  "Sort Space Used"?: number;
  "Sort Space Type"?: string;
  Plans?: RawPlanNode[];
  [key: string]: unknown;
}

interface RawExplainDocument extends RawPlanNode {
  Plan?: RawPlanNode;
}

export function parseExplainJson(rawJson: string): ParsedExplainResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch (err) {
    throw new Error(`Invalid JSON: ${(err as Error)?.message || "Syntax error"}`);
  }

  let rootPlanObj: RawPlanNode | null | undefined = null;
  let executionTime = 0;
  let planningTime = 0;

  const doc = parsed as RawExplainDocument | RawExplainDocument[] | null;
  if (Array.isArray(doc) && doc.length > 0) {
    rootPlanObj = doc[0].Plan;
    executionTime = Number(doc[0]["Execution Time"] || doc[0]["Total Runtime"] || 0);
    planningTime = Number(doc[0]["Planning Time"] || 0);
  } else if (doc && !Array.isArray(doc) && typeof doc === "object") {
    if (doc.Plan) {
      rootPlanObj = doc.Plan;
      executionTime = Number(doc["Execution Time"] || doc["Total Runtime"] || 0);
      planningTime = Number(doc["Planning Time"] || 0);
    } else if (doc["Node Type"]) {
      rootPlanObj = doc;
    }
  }

  if (!rootPlanObj) {
    throw new Error("No 'Plan' property found in the PostgreSQL EXPLAIN JSON output.");
  }

  let nodeIdCounter = 0;

  function convertJsonNode(rawNode: RawPlanNode, depth = 0): ExplainNode {
    const id = `node-${++nodeIdCounter}`;
    const nodeType = rawNode["Node Type"] || "Unknown";
    const startupCost = Number(rawNode["Startup Cost"] || 0);
    const totalCost = Number(rawNode["Total Cost"] || 0);
    const planRows = Number(rawNode["Plan Rows"] || 0);
    const planWidth = Number(rawNode["Plan Width"] || 0);

    const actualStartupTime =
      rawNode["Actual Startup Time"] !== undefined
        ? Number(rawNode["Actual Startup Time"])
        : undefined;
    const actualTotalTime =
      rawNode["Actual Total Time"] !== undefined
        ? Number(rawNode["Actual Total Time"])
        : undefined;
    const actualRows =
      rawNode["Actual Rows"] !== undefined ? Number(rawNode["Actual Rows"]) : undefined;
    const actualLoops =
      rawNode["Actual Loops"] !== undefined ? Number(rawNode["Actual Loops"]) : 1;

    // Buffers
    const sharedHit = Number(rawNode["Shared Hit Blocks"] || 0);
    const sharedRead = Number(rawNode["Shared Read Blocks"] || 0);
    const sharedDirtied = Number(rawNode["Shared Dirtied Blocks"] || 0);
    const sharedWritten = Number(rawNode["Shared Written Blocks"] || 0);
    const tempRead = Number(rawNode["Temp Read Blocks"] || 0);
    const tempWritten = Number(rawNode["Temp Written Blocks"] || 0);
    const localHit = Number(rawNode["Local Hit Blocks"] || 0);
    const localRead = Number(rawNode["Local Read Blocks"] || 0);

    const buffers: BufferStats = {
      sharedHit,
      sharedRead,
      sharedDirtied,
      sharedWritten,
      tempRead,
      tempWritten,
      localHit,
      localRead,
      hitRatio: calculateHitRatio(sharedHit, sharedRead),
    };

    // Stale statistics
    let estimationFactor = 1;
    let isStaleStats = false;
    if (actualRows !== undefined && planRows > 0) {
      estimationFactor = actualRows / planRows;
      if (estimationFactor >= 5 || estimationFactor <= 0.2) {
        isStaleStats = true;
      }
    }

    // Children
    const rawPlans = rawNode.Plans || [];
    const children: ExplainNode[] = [];

    const node: ExplainNode = {
      id,
      nodeType,
      relationName: rawNode["Relation Name"],
      schema: rawNode.Schema,
      alias: rawNode.Alias,
      indexName: rawNode["Index Name"],
      indexCond: rawNode["Index Cond"],
      filter: rawNode.Filter,
      rowsRemovedByFilter:
        rawNode["Rows Removed by Filter"] !== undefined
          ? Number(rawNode["Rows Removed by Filter"])
          : undefined,
      hashCond: rawNode["Hash Cond"],
      joinType: rawNode["Join Type"],
      sortKey: rawNode["Sort Key"],
      sortMethod: rawNode["Sort Method"],
      sortSpaceUsed: rawNode["Sort Space Used"],
      sortSpaceType: rawNode["Sort Space Type"],
      startupCost,
      totalCost,
      planRows,
      planWidth,
      actualStartupTime,
      actualTotalTime,
      actualRows,
      actualLoops,
      exclusiveTime: 0,
      inclusiveTime: 0,
      percentOfTotal: 0,
      isBottleneck: false,
      estimationFactor,
      isStaleStats,
      buffers,
      children,
      depth,
      issues: [],
    };

    for (const childRaw of rawPlans) {
      children.push(convertJsonNode(childRaw, depth + 1));
    }

    return node;
  }

  const rootNode = convertJsonNode(rootPlanObj, 0);

  // If executionTime not given, derive from root actualTotalTime
  if (!executionTime && rootNode.actualTotalTime !== undefined) {
    executionTime = rootNode.actualTotalTime * (rootNode.actualLoops || 1);
  }

  // Compute timings and percentages
  computeTimings(rootNode, executionTime);
  analyzeNode(rootNode, executionTime);

  // Summary aggregation
  const allIssues: { node: ExplainNode; issue: PlanIssue }[] = [];
  collectAllIssues(rootNode, allIssues);

  let totalHit = 0;
  let totalRead = 0;
  function sumBuffers(n: ExplainNode) {
    if (n.buffers) {
      totalHit += n.buffers.sharedHit;
      totalRead += n.buffers.sharedRead;
    }
    for (const c of n.children) sumBuffers(c);
  }
  sumBuffers(rootNode);

  const overallCacheHitRatio = calculateHitRatio(totalHit, totalRead);
  const primaryBottleneck = findBottleneckNode(rootNode);
  const totalNodes = countNodes(rootNode);

  const criticalIssuesCount = allIssues.filter((i) => i.issue.type === "critical").length;
  const warningIssuesCount = allIssues.filter((i) => i.issue.type === "warning").length;

  return {
    rootNode,
    summary: {
      totalExecutionTime: Math.round(executionTime * 1000) / 1000,
      planningTime: Math.round(planningTime * 1000) / 1000,
      totalCost: rootNode.totalCost,
      overallCacheHitRatio,
      totalNodes,
      primaryBottleneck,
      criticalIssuesCount,
      warningIssuesCount,
      allIssues,
    },
  };
}

// Parse Raw Text format from standard PostgreSQL EXPLAIN ANALYZE
export function parseExplainText(rawText: string): ParsedExplainResult {
  const lines = rawText.split("\n");
  let executionTime = 0;
  let planningTime = 0;

  // Extract planning & execution time from bottom
  for (const line of lines) {
    const planMatch = line.match(/Planning Time:\s*([\d.]+)\s*ms/i);
    if (planMatch) planningTime = parseFloat(planMatch[1]);
    const execMatch = line.match(/Execution Time:\s*([\d.]+)\s*ms/i);
    if (execMatch) executionTime = parseFloat(execMatch[1]);
  }

  interface LineNode {
    indent: number;
    text: string;
    extraLines: string[];
    children: LineNode[];
  }

  // Without this, any text at all became a one-node "optimal" plan. COSTS OFF output has no (cost=...), only node names.
  if (!/\((?:cost|actual)|^\s*->|^\s*(?:Seq Scan|Index|Bitmap|Tid|Hash|Merge|Nested Loop|Sort|Incremental|Limit|Aggregate|GroupAggregate|Group|HashAggregate|Unique|Append|Result|Gather|Materialize|Memoize|CTE|Subquery|Function|Values|WindowAgg|SetOp|LockRows|Insert|Update|Delete|Foreign|Parallel)\b/m.test(rawText)) {
    throw new Error("No execution plan nodes found in the EXPLAIN text output.");
  }

  const rootLineNodes: LineNode[] = [];
  const stack: LineNode[] = [];

  // Parse lines into hierarchy by counting leading spaces and -> markers
  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (
      !trimmed ||
      trimmed.startsWith("Planning Time:") ||
      trimmed.startsWith("Execution Time:") ||
      trimmed.startsWith("Trigger ") ||
      trimmed.startsWith("Settings:") ||
      /^(?:QUERY PLAN|-{3,}|\(\d+ rows?\))$/.test(trimmed) // psql's header, rule and footer
    ) {
      continue;
    }

    // Check if line starts a new plan node (contains (cost=...) or starts with ->)
    const isPlanNode =
      trimmed.includes("(cost=") ||
      trimmed.startsWith("->") ||
      (stack.length === 0 && !trimmed.startsWith("Filter:") && !trimmed.startsWith("Buffers:"));

    if (isPlanNode) {
      const leadingSpaces = rawLine.search(/\S|$/);
      const isArrow = trimmed.startsWith("->");
      const effectiveIndent = leadingSpaces + (isArrow ? 2 : 0);

      const newNode: LineNode = {
        indent: effectiveIndent,
        text: trimmed.replace(/^->\s*/, ""),
        extraLines: [],
        children: [],
      };

      while (stack.length > 0 && stack[stack.length - 1].indent >= effectiveIndent) {
        stack.pop();
      }

      if (stack.length === 0) {
        rootLineNodes.push(newNode);
      } else {
        stack[stack.length - 1].children.push(newNode);
      }
      stack.push(newNode);
    } else {
      // Sub-line / metadata belonging to current top of stack (e.g. Filter:, Buffers:, Sort Method:)
      if (stack.length > 0) {
        stack[stack.length - 1].extraLines.push(trimmed);
      }
    }
  }

  if (rootLineNodes.length === 0) {
    throw new Error("No execution plan nodes found in the EXPLAIN text output.");
  }

  let nodeIdCounter = 0;

  function buildNodeFromLine(ln: LineNode, depth = 0): ExplainNode {
    const id = `node-${++nodeIdCounter}`;
    const mainText = ln.text;

    // Match nodeType and relation: e.g. "Seq Scan on users u" or "Hash Join" or "Index Scan using idx_users_id on users"
    let nodeType = "Plan Node";
    let relationName: string | undefined;
    let alias: string | undefined;
    let indexName: string | undefined;

    const costMatch = mainText.match(
      /^(.*?)\s*\(cost=([\d.]+)\.\.([\d.]+)\s+rows=(\d+)\s+width=(\d+)\)/
    );
    let startupCost = 0;
    let totalCost = 0;
    let planRows = 0;
    let planWidth = 0;

    let preText = mainText;

    if (costMatch) {
      preText = costMatch[1].trim();
      startupCost = parseFloat(costMatch[2]);
      totalCost = parseFloat(costMatch[3]);
      planRows = parseInt(costMatch[4], 10);
      planWidth = parseInt(costMatch[5], 10);
    }

    // Parse preText for nodeType, relation, index
    if (preText.includes(" on ")) {
      const parts = preText.split(" on ");
      const typePart = parts[0].trim();
      const relPart = parts[1].trim();

      if (typePart.includes(" using ")) {
        const uParts = typePart.split(" using ");
        nodeType = uParts[0].trim();
        indexName = uParts[1].trim();
      } else {
        nodeType = typePart;
      }

      const relTokens = relPart.split(/\s+/);
      relationName = relTokens[0];
      if (relTokens.length > 1) {
        alias = relTokens[1];
      }
    } else {
      nodeType = preText;
    }

    // Match actual time and rows: e.g. (actual time=0.045..138.450 rows=850 loops=1)
    let actualStartupTime: number | undefined;
    let actualTotalTime: number | undefined;
    let actualRows: number | undefined;
    let actualLoops = 1;

    const actualMatch = mainText.match(
      /actual\s+time=([\d.]+)\.\.([\d.]+)\s+rows=(\d+)\s+loops=(\d+)/i
    );
    if (actualMatch) {
      actualStartupTime = parseFloat(actualMatch[1]);
      actualTotalTime = parseFloat(actualMatch[2]);
      actualRows = parseInt(actualMatch[3], 10);
      actualLoops = parseInt(actualMatch[4], 10);
    }

    // Parse extraLines
    let filter: string | undefined;
    let rowsRemovedByFilter: number | undefined;
    let indexCond: string | undefined;
    let hashCond: string | undefined;
    let sortMethod: string | undefined;
    let sortSpaceType: string | undefined;
    let sortSpaceUsed: number | undefined;
    const sortKey: string[] = [];

    let sharedHit = 0;
    let sharedRead = 0;
    let sharedDirtied = 0;
    let sharedWritten = 0;

    for (const extra of ln.extraLines) {
      if (extra.startsWith("Filter:")) {
        filter = extra.replace(/^Filter:\s*/, "");
      } else if (extra.startsWith("Rows Removed by Filter:")) {
        const num = extra.match(/Rows Removed by Filter:\s*(\d+)/i);
        if (num) rowsRemovedByFilter = parseInt(num[1], 10);
      } else if (extra.startsWith("Index Cond:")) {
        indexCond = extra.replace(/^Index Cond:\s*/, "");
      } else if (extra.startsWith("Hash Cond:")) {
        hashCond = extra.replace(/^Hash Cond:\s*/, "");
      } else if (extra.startsWith("Sort Key:")) {
        sortKey.push(extra.replace(/^Sort Key:\s*/, ""));
      } else if (extra.startsWith("Sort Method:")) {
        const sMatch = extra.match(/Sort Method:\s*([^\s]+)\s+(Memory|Disk):\s*(\d+)kB/i);
        if (sMatch) {
          sortMethod = sMatch[1];
          sortSpaceType = sMatch[2];
          sortSpaceUsed = parseInt(sMatch[3], 10);
        } else {
          sortMethod = extra.replace(/^Sort Method:\s*/, "");
        }
      } else if (extra.startsWith("Buffers:")) {
        const hitMatch = extra.match(/hit=(\d+)/i);
        if (hitMatch) sharedHit = parseInt(hitMatch[1], 10);
        const readMatch = extra.match(/read=(\d+)/i);
        if (readMatch) sharedRead = parseInt(readMatch[1], 10);
        const dirtiedMatch = extra.match(/dirtied=(\d+)/i);
        if (dirtiedMatch) sharedDirtied = parseInt(dirtiedMatch[1], 10);
        const writtenMatch = extra.match(/written=(\d+)/i);
        if (writtenMatch) sharedWritten = parseInt(writtenMatch[1], 10);
      }
    }

    const buffers: BufferStats = {
      sharedHit,
      sharedRead,
      sharedDirtied,
      sharedWritten,
      tempRead: 0,
      tempWritten: 0,
      localHit: 0,
      localRead: 0,
      hitRatio: calculateHitRatio(sharedHit, sharedRead),
    };

    let estimationFactor = 1;
    let isStaleStats = false;
    if (actualRows !== undefined && planRows > 0) {
      estimationFactor = actualRows / planRows;
      if (estimationFactor >= 5 || estimationFactor <= 0.2) {
        isStaleStats = true;
      }
    }

    const children: ExplainNode[] = [];
    const node: ExplainNode = {
      id,
      nodeType,
      relationName,
      alias,
      indexName,
      indexCond,
      filter,
      rowsRemovedByFilter,
      hashCond,
      sortKey: sortKey.length > 0 ? sortKey : undefined,
      sortMethod,
      sortSpaceType,
      sortSpaceUsed,
      startupCost,
      totalCost,
      planRows,
      planWidth,
      actualStartupTime,
      actualTotalTime,
      actualRows,
      actualLoops,
      exclusiveTime: 0,
      inclusiveTime: 0,
      percentOfTotal: 0,
      isBottleneck: false,
      estimationFactor,
      isStaleStats,
      buffers,
      children,
      depth,
      issues: [],
    };

    for (const childLn of ln.children) {
      children.push(buildNodeFromLine(childLn, depth + 1));
    }

    return node;
  }

  const rootNode = buildNodeFromLine(rootLineNodes[0], 0);

  if (!executionTime && rootNode.actualTotalTime !== undefined) {
    executionTime = rootNode.actualTotalTime * (rootNode.actualLoops || 1);
  }

  computeTimings(rootNode, executionTime);
  analyzeNode(rootNode, executionTime);

  const allIssues: { node: ExplainNode; issue: PlanIssue }[] = [];
  collectAllIssues(rootNode, allIssues);

  let totalHit = 0;
  let totalRead = 0;
  function sumBuffers(n: ExplainNode) {
    if (n.buffers) {
      totalHit += n.buffers.sharedHit;
      totalRead += n.buffers.sharedRead;
    }
    for (const c of n.children) sumBuffers(c);
  }
  sumBuffers(rootNode);

  const overallCacheHitRatio = calculateHitRatio(totalHit, totalRead);
  const primaryBottleneck = findBottleneckNode(rootNode);
  const totalNodes = countNodes(rootNode);

  return {
    rootNode,
    summary: {
      totalExecutionTime: Math.round(executionTime * 1000) / 1000,
      planningTime: Math.round(planningTime * 1000) / 1000,
      totalCost: rootNode.totalCost,
      overallCacheHitRatio,
      totalNodes,
      primaryBottleneck,
      criticalIssuesCount: allIssues.filter((i) => i.issue.type === "critical").length,
      warningIssuesCount: allIssues.filter((i) => i.issue.type === "warning").length,
      allIssues,
    },
  };
}

// Unified parser that auto-detects JSON or Text
export function parseExplainPlan(rawInput: string): ParsedExplainResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error("Please paste EXPLAIN ANALYZE output to analyze.");
  }

  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    return parseExplainJson(trimmed);
  }

  return parseExplainText(trimmed);
}

// 3 Realistic PostgreSQL EXPLAIN Presets for 1-Click Testing
export interface ExplainPreset {
  id: string;
  nameVi: string;
  nameEn: string;
  descriptionVi: string;
  descriptionEn: string;
  query: string;
  format: "text" | "json";
}

export const EXPLAIN_PRESETS: ExplainPreset[] = [
  {
    id: "slow-seq-scan",
    nameVi: "Quét tuần tự chậm (Slow Seq Scan)",
    nameEn: "Slow Seq Scan on Orders",
    descriptionVi:
      "Truy vấn bảng orders 500k bản ghi không có index, quét tuần tự chiếm 92% thời gian và loại bỏ 490k dòng.",
    descriptionEn:
      "Sequential scan on 500k-row table without index, causing 92% runtime bottleneck and removing 490k rows via Filter.",
    format: "text",
    query: `Limit  (cost=12540.00..12540.05 rows=20 width=180) (actual time=214.520..214.535 rows=20 loops=1)
  Buffers: shared hit=4210 read=8340
  ->  Sort  (cost=12540.00..12552.50 rows=5000 width=180) (actual time=214.518..214.525 rows=20 loops=1)
        Sort Key: o.created_at DESC
        Sort Method: top-N heapsort  Memory: 28kB
        Buffers: shared hit=4210 read=8340
        ->  Seq Scan on orders o  (cost=0.00..12250.00 rows=5000 width=180) (actual time=0.082..198.340 rows=4820 loops=1)
              Filter: ((status = 'pending'::text) AND (total_amount > 100.00))
              Rows Removed by Filter: 495180
              Buffers: shared hit=4100 read=8340
Planning Time: 0.345 ms
Execution Time: 214.680 ms`,
  },
  {
    id: "nested-loop-join",
    nameVi: "Nested Loop Join lặp cao (High Loops)",
    nameEn: "Nested Loop Join with High Loops",
    descriptionVi:
      "Vòng lặp lồng nhau giữa customers và order_items thực thi 12,000 loops do thiếu chỉ mục trên khóa ngoại order_id.",
    descriptionEn:
      "Nested loop join between customers and order items executing 12,000 loops due to missing foreign key index.",
    format: "text",
    query: `Nested Loop  (cost=0.56..18450.20 rows=1200 width=210) (actual time=0.120..185.450 rows=12500 loops=1)
  Buffers: shared hit=28450 read=1450
  ->  Seq Scan on customers c  (cost=0.00..340.00 rows=100 width=95) (actual time=0.035..2.140 rows=120 loops=1)
        Filter: (country = 'VN'::text)
        Rows Removed by Filter: 4880
        Buffers: shared hit=240
  ->  Index Scan using idx_orders_customer_id on orders o  (cost=0.42..150.20 rows=30 width=115) (actual time=0.024..1.480 rows=104 loops=120)
        Index Cond: (customer_id = c.id)
        Filter: (total_amount > 50.00)
        Rows Removed by Filter: 12
        Buffers: shared hit=28210 read=1450
Planning Time: 0.450 ms
Execution Time: 186.250 ms`,
  },
  {
    id: "indexed-query-json",
    nameVi: "Index Scan tối ưu (JSON Format)",
    nameEn: "Optimized Index Scan (JSON)",
    descriptionVi:
      "Truy vấn tối ưu sử dụng B-Tree Index, tỷ lệ trúng RAM Cache 100%, thời gian phản hồi siêu tốc 0.85 ms.",
    descriptionEn:
      "High-performance index scan using B-Tree index with 100% RAM cache hit and sub-millisecond execution.",
    format: "json",
    query: `[
  {
    "Plan": {
      "Node Type": "Index Scan",
      "Parallel Aware": false,
      "Async Aware": false,
      "Scan Direction": "Forward",
      "Index Name": "idx_users_email",
      "Relation Name": "users",
      "Schema": "public",
      "Alias": "u",
      "Startup Cost": 0.42,
      "Total Cost": 8.44,
      "Plan Rows": 1,
      "Plan Width": 136,
      "Actual Startup Time": 0.042,
      "Actual Total Time": 0.045,
      "Actual Rows": 1,
      "Actual Loops": 1,
      "Index Cond": "(email = 'user@verdbench.ninhhub.id.vn'::text)",
      "Rows Removed by Index Recheck": 0,
      "Shared Hit Blocks": 4,
      "Shared Read Blocks": 0,
      "Shared Dirtied Blocks": 0,
      "Shared Written Blocks": 0
    },
    "Planning Time": 0.125,
    "Triggers": [],
    "Execution Time": 0.085
  }
]`,
  },
];
