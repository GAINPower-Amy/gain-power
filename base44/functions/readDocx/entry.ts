import { Buffer } from 'node:buffer';
import * as mammoth from 'npm:mammoth';
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
    
    const res = await fetch("https://media.base44.com/files/public/698df6f8e4033c78a98bc691/d7e22e54b_GAIN_Directory_Spec.docx");
    const arrayBuffer = await res.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const result = await mammoth.extractRawText({ buffer });
    
    const llmResult = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt: `Read the following spec document and extract ONLY instructions or tasks related to updating the app's UI, components, or frontend logic. Ignore the schema additions and org data mapping table. List the required UI updates clearly. \n\nDocument Text:\n${result.value}`,
        model: "claude_sonnet_4_6",
    });

    const chunks = [];
    for (let i = 0; i < llmResult.length; i += 1000) {
      chunks.push(llmResult.substring(i, i + 1000));
    }

    return Response.json({ instructions: chunks });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});