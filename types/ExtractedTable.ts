type TableRow = Record<string, string>;

type ExtractedTable = {
  title: string;
  columns: string[];
  rows: TableRow[];
};

type AIJsonResponse = {
  tables: ExtractedTable[];
};