import { Buffer } from 'node:buffer';
import * as mammoth from 'npm:mammoth';
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
    
    // Fetch and extract the text from the docx file
    const res = await fetch("https://media.base44.com/files/public/698df6f8e4033c78a98bc691/99e60b6be_GAIN_Directory_Spec.docx");
    const arrayBuffer = await res.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const result = await mammoth.extractRawText({ buffer });
    
    // Use LLM to extract ONLY the data mapping table and format it into JSON
    const llmResult = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt: `Parse the following spec document into a JSON format. Extract ONLY the data mapping table for organizations. Pay special attention to the data mapping, where ✓ means true and — means false. "Endorses", "Donates", and "Ind. Exp." map to "endorses_candidates", "donates_to_candidates", and "makes_independent_expenditures" respectively. Some orgs have specific notes like changing org_type or program_tactic_focus. \n\nDocument Text:\n${result.value}`,
        model: "gemini_3_flash",
        response_json_schema: {
            type: "object",
            properties: {
                org_mapping: {
                    type: "array",
                    items: {
                        type: "object",
                        properties: {
                            org_name: { type: "string" },
                            updates: { type: "object", additionalProperties: true }
                        }
                    }
                }
            }
        }
    });

    const parsed = typeof llmResult === "string" ? JSON.parse(llmResult) : llmResult;
    const mappings = parsed.org_mapping || (parsed.response && parsed.response.org_mapping) || [];
    
    let updatedCount = 0;
    let skippedArchived = [];
    let failedOrgs = [];

    // Apply the updates to the organizations in the database
    for (const mapping of mappings) {
      if (!mapping.org_name || !mapping.updates) continue;
      
      const searchOrgs = await base44.asServiceRole.entities.Organization.filter({ 
        org_name: mapping.org_name 
      }, null, 1);
      
      if (searchOrgs && searchOrgs.length > 0) {
        const org = searchOrgs[0];
        const isArchived = org.status === "archived" || org.listing_status === "archived" || org.listing_status === "removed";
        if (isArchived) {
          skippedArchived.push(mapping.org_name);
          continue;
        }
        const orgId = org.id;
        
        // Handle array fields properly (e.g. if the document says to add "advocacy" to program_tactic_focus)
        // For simplicity, we just merge or set the fields as the LLM provided them.
        try {
          await base44.asServiceRole.entities.Organization.update(orgId, mapping.updates);
          updatedCount++;
        } catch (e) {
          failedOrgs.push(mapping.org_name);
        }
      } else {
        failedOrgs.push(mapping.org_name + " (not found)");
      }
    }

    return Response.json({ success: true, updatedCount, skippedArchived, totalFoundInDoc: mappings.length, failedOrgs });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});