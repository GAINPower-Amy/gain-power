import { Buffer } from 'node:buffer';
import * as mammoth from 'npm:mammoth';
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
    const { start = 0, count = 4 } = await req.json();
    
    const res = await fetch("https://media.base44.com/files/public/698df6f8e4033c78a98bc691/99e60b6be_GAIN_Directory_Spec.docx");
    const arrayBuffer = await res.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    // using extractRawText
    const result = await mammoth.extractRawText({ buffer });
    
    const llmResult = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt: `Parse the following spec document into a JSON format. Extract ONLY the 16 new fields from section 2a. Do NOT extract the data mapping table yet. \n\nDocument Text:\n${result.value}`,
        model: "claude_sonnet_4_6",
        response_json_schema: {
            type: "object",
            properties: {
                new_fields: {
                    type: "array",
                    items: {
                        type: "object",
                        properties: {
                            name: { type: "string" },
                            type: { type: "string" },
                            options: { type: "array", items: { type: "string" } },
                            description: { type: "string" }
                        }
                    }
                }
            }
        }
    });

    const parsed = typeof llmResult === "string" ? JSON.parse(llmResult) : llmResult;
    const fields = parsed.new_fields || (parsed.response && parsed.response.new_fields) || [];
    
    return Response.json({
        total: fields.length,
        fields: fields.slice(start, start + count)
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});