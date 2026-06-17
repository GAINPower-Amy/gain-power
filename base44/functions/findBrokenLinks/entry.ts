import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

async function searchFiles(dir) {
  let results = [];
  try {
    for await (const entry of Deno.readDir(dir)) {
      const path = `${dir}/${entry.name}`;
      if (entry.isDirectory && !path.includes('node_modules') && !path.includes('.git')) {
        results.push(...await searchFiles(path));
      } else if (entry.isFile && (path.endsWith('.js') || path.endsWith('.jsx') || path.endsWith('.ts') || path.endsWith('.tsx'))) {
        const text = await Deno.readTextFile(path).catch(() => "");
        
        const navigateMatches = text.match(/navigate\(\s*['"]([^'"]+)['"]\s*\)/g);
        if (navigateMatches) {
          for (const match of navigateMatches) {
            const dest = match.match(/navigate\(\s*['"]([^'"]+)['"]\s*\)/)[1];
            if (!dest.startsWith('/') && !dest.startsWith('http') && dest !== '-1') {
              results.push({ type: 'navigate', path, match });
            }
          }
        }
        
        const hrefMatches = text.match(/href=["']([^"']+)["']/g);
        if (hrefMatches) {
          for (const match of hrefMatches) {
            const dest = match.match(/href=["']([^"']+)["']/)[1];
            if (!dest.startsWith('/') && !dest.startsWith('http') && !dest.startsWith('mailto:') && !dest.startsWith('#') && !dest.startsWith('tel:')) {
              results.push({ type: 'href', path, match });
            }
          }
        }
        
        const linkMatches2 = text.match(/<Link\s+[^>]*to=\{['"]([^"']+)['"]\}/g);
        if (linkMatches2) {
            for (const match of linkMatches2) {
                const dest = match.match(/to=\{['"]([^"']+)['"]\}/)[1];
                if (!dest.startsWith('/') && !dest.startsWith('http') && !dest.startsWith('mailto:') && !dest.startsWith('#')) {
                    results.push({ type: 'link2', path, match });
                }
            }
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

    const files = await searchFiles('./src');
    return Response.json({ files });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});