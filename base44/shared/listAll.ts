// Reads every record of an entity in pages, so matching and duplicate checks
// never silently stop at the first page once a table passes the page size.
export async function listAllRecords(entity: any, sort = '-created_date', pageSize = 500, max = 20000): Promise<any[]> {
  const out: any[] = [];
  for (let skip = 0; skip < max; skip += pageSize) {
    const page = await entity.list(sort, pageSize, skip);
    if (!Array.isArray(page) || page.length === 0) break;
    out.push(...page);
    if (page.length < pageSize) break;
  }
  return out;
}
