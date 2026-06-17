import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

async function searchFiles(dir, query) {
  let results = [];
  try {
    for await (const entry of Deno.readDir(dir)) {
      const path = `${dir}/${entry.name}`;
      if (entry.isDirectory && !path.includes('node_modules') && !path.includes('.git')) {
        results.push(...await searchFiles(path, query));
      } else if (entry.isFile) {
        const text = await Deno.readTextFile(path).catch(() => "");
        if (text.includes(query)) {
          results.push(path);
        }
      }
    }
  } catch (err) {}
  return results;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
    const payload = await req.json();
    const files = await searchFiles('./src', payload.query || 'data-collection-item-id');
    return Response.json({ files });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});