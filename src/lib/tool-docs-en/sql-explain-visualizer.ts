import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "PostgreSQL EXPLAIN ANALYZE Visualizer (Query Plan Visualizer)",
  category: "Data",
  overview:
    "Optimising database queries is a vital skill for every backend engineer and DBA. PostgreSQL's `EXPLAIN (ANALYZE, BUFFERS)` gives the whole picture of how the query planner scans tables, picks join algorithms, sorts and uses the RAM cache. But the raw result, an indented block of text, is hard to read and easy to misread, so key bottlenecks get missed. The Verdbench PostgreSQL EXPLAIN ANALYZE Visualizer parses both TEXT and JSON formats entirely in your browser, turns the execution data into an interactive hierarchical tree, automatically highlights bottlenecks consuming over 30% of the time, spots wasteful full-table scans (Seq Scan), warns about stale statistics and gives precise index optimisation recommendations.",
  features: [
    {
      title: "Both TEXT and JSON formats",
      description:
        "Automatically detects and parses standard EXPLAIN text from the psql terminal as well as the modern JSON exported by admin tools such as DBeaver, pgAdmin, DataGrip and Postico.",
    },
    {
      title: "Interactive plan tree",
      description:
        "Visualises the hierarchical data flow between parent and child nodes, with a progress bar showing the share of execution time, and lets you expand or collapse each branch of the query.",
    },
    {
      title: "Automatic bottleneck detection and smart warnings",
      description:
        "Flags in red any operator taking over 30% of the total query time, warns about Seq Scan on large tables, detects Nested Loops repeated thousands of times and warns when a sort spills to disk.",
    },
    {
      title: "Stale statistics detection",
      description:
        "Measures the gap between plan rows and actual rows. When the difference exceeds 5x to 10x, the tool suggests running `ANALYZE` to refresh the pg_statistic table.",
    },
    {
      title: "Buffer I/O and RAM cache hit rate",
      description:
        "Shows the RAM cache hit ratio (shared hit) and physical disk reads (shared read), so you can judge the query's real I/O impact on the server hardware.",
    },
  ],
  cheatsheet: {
    title: "Common PostgreSQL operators and tuning strategies",
    headers: ["Operator (node type)", "How it works", "Optimisation"],
    rows: [
      [
        "Seq Scan (sequential scan)",
        "Reads every data page of the whole table from start to end",
        "Create a B-tree index on the columns in the WHERE clause or the JOIN's ON",
      ],
      [
        "Index Scan",
        "Walks the B-tree index to find record pointers, then reads the table pages",
        "Ideal when filtering few rows (< 5-10% of all records). Make sure the index is not bloated",
      ],
      [
        "Index Only Scan",
        "Reads data directly from the B-tree leaf pages without touching the table",
        "The best performance. Use the INCLUDE clause (covering index) to carry extra SELECT columns",
      ],
      [
        "Bitmap Heap Scan",
        "Builds a bitmap of data pages from one or more indexes and reads them in bulk",
        "Very effective when combining several AND / OR conditions across independent indexes",
      ],
      [
        "Nested Loop Join",
        "Loops over each row of the outer table to search the inner table",
        "Needs an index on the inner table's foreign key; avoid if both tables are very large",
      ],
      [
        "Hash Join",
        "Builds a hash table in RAM for the small table, then scans the large one to match",
        "Raise `work_mem` if the hash table spills to disk (batches > 1)",
      ],
      [
        "Sort (external sort/disk)",
        "A sort that exceeds work_mem and must write temporarily to disk",
        "Raise `SET work_mem = '64MB';` or create an index with the sort order built in (ORDER BY col ASC/DESC)",
      ],
    ],
  },
  faqs: [
    {
      question: "What is the core difference between `EXPLAIN` and `EXPLAIN ANALYZE`?",
      answer:
        "`EXPLAIN` only shows the planned execution estimated by the query optimiser from static statistics, without running the statement. `EXPLAIN ANALYZE` actually executes the SQL on the database to measure the real time (`actual time`), real rows (`actual rows`) and number of loops (`loops`). Important: for INSERT, UPDATE and DELETE statements, `EXPLAIN ANALYZE` changes real data, so wrap it in a rolled-back transaction: `BEGIN; EXPLAIN ANALYZE ...; ROLLBACK;`.",
    },
    {
      question: "Why should I always include the `BUFFERS` option when analysing a plan?",
      answer:
        "The `BUFFERS` option (for example `EXPLAIN (ANALYZE, BUFFERS)`) gives vital I/O information: how many 8KB blocks were read from the RAM cache (`shared hit`) and how many had to be read from physical disk (`shared read`). A high cache hit rate (> 95%) means the query was served from RAM at microsecond speed, not bottlenecked by disk reads and writes.",
    },
    {
      question: "Why do actual rows differ so much from plan rows?",
      answer:
        "PostgreSQL's planner estimates cost and chooses algorithms from the probabilistic `pg_statistic` statistics. If a table has just gone through many large INSERT, UPDATE or DELETE operations without updated statistics, the optimiser may misjudge the row count and pick the wrong algorithm (for example a Nested Loop instead of a Hash Join). Just run `ANALYZE table_name;` so the database refreshes its statistics.",
    },
    {
      question: "How do I export the JSON format from psql or an application?",
      answer:
        "Add the `FORMAT JSON` option to the EXPLAIN statement: `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) SELECT ...;`. The result is a fully structured JSON string you can copy as is and paste into Verdbench to visualise.",
    },
    {
      question: "Is my query plan data sent to an outside server?",
      answer:
        "No. An EXPLAIN plan can contain your company's table names, column names and sensitive constant values, so Verdbench's tool is built to run 100% in browser memory with JavaScript. No text or data is sent over the internet.",
    },
  ],
};
