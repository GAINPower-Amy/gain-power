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
  const payload = await req.json();
  const files = await searchFiles('./src', payload.query || 'data-collection-item-id');
  return Response.json({ files });
});