import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

async function searchFiles(dir) {
  let results = [];
  try {
    for await (const entry of Deno.readDir(dir)) {
      const path = `${dir}/${entry.name}`;
      if (entry.isDirectory) {
        results.push(...await searchFiles(path));
      } else if (entry.isFile && (path.endsWith('.js') || path.endsWith('.jsx') || path.endsWith('.ts') || path.endsWith('.tsx'))) {
        const text = await Deno.readTextFile(path);
        if (text.includes('Deno.')) {
          results.push(path);
        }
      }
    }
  } catch (err) {
    // Ignore errors for unreadable dirs
  }
  return results;
}

Deno.serve(async (req) => {
  const files = await searchFiles('./src');
  return Response.json({ files });
});