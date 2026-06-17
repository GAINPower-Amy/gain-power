import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
    
    const payload = await req.json();

    const data = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: "Extract the exact schema of the new fields to add to the Organization entity from the document, and the data mapping for the organizations. Return a JSON with { new_fields: [{name, type, enum, description}], existing_fields: [{name}], org_mapping: [{org_name, updates: {field: value}}] }. Pay attention to boolean values like ✓ meaning true and — meaning false.",
      file_urls: ["https://media.base44.com/files/public/698df6f8e4033c78a98bc691/99e60b6be_GAIN_Directory_Spec.docx"],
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
                enum: { type: "array", items: { type: "string" } }, 
                description: { type: "string" },
                is_array: { type: "boolean" },
                default: { type: "boolean" }
              } 
            } 
          },
          existing_fields: { 
            type: "array", 
            items: { type: "string" } 
          },
          org_mapping: { 
            type: "array", 
            items: { 
              type: "object", 
              properties: { 
                org_name: { type: "string" }, 
                updates: { type: "object" } 
              } 
            } 
          }
        }
      }
    });

    return Response.json(data);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});