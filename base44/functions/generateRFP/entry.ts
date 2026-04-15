import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { jsPDF } from 'npm:jspdf@4.0.0';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { formData, selectedVendors } = await req.json();
        const doc = new jsPDF();

        // Document Header
        doc.setFontSize(22);
        doc.text('Request for Proposal', 20, 20);

        doc.setFontSize(16);
        doc.text(formData.project_title || 'Untitled Project', 20, 30);

        doc.setFontSize(12);
        doc.text(`Requested By: ${user.full_name} ${formData.requester_org ? `(${formData.requester_org})` : ''}`, 20, 40);
        doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 47);

        // Project Details
        doc.setFontSize(14);
        doc.text('Project Description', 20, 60);
        doc.setFontSize(10);
        const splitDescription = doc.splitTextToSize(formData.project_description || 'No description provided.', 170);
        doc.text(splitDescription, 20, 67);

        let yPos = 67 + (splitDescription.length * 5) + 10;

        if (yPos > 250) { doc.addPage(); yPos = 20; }

        doc.setFontSize(12);
        doc.text(`Budget Range: ${formData.budget_range || 'Not specified'}`, 20, yPos);
        yPos += 7;
        doc.text(`Timeline: ${formData.timeline || 'Not specified'}`, 20, yPos);
        yPos += 7;
        doc.text(`Proposal Deadline: ${formData.deadline ? new Date(formData.deadline).toLocaleDateString() : 'Not specified'}`, 20, yPos);
        yPos += 15;

        if (yPos > 250) { doc.addPage(); yPos = 20; }

        // Vendors
        doc.setFontSize(14);
        doc.text('Selected Vendors', 20, yPos);
        yPos += 7;
        doc.setFontSize(10);

        if (selectedVendors && selectedVendors.length > 0) {
            selectedVendors.forEach(vendor => {
                if (yPos > 270) { doc.addPage(); yPos = 20; }
                doc.text(`• ${vendor.org_name}`, 20, yPos);
                yPos += 6;
            });
        } else {
            doc.text('None selected', 20, yPos);
        }

        const dataUri = doc.output('datauristring');

        return Response.json({ pdfDataUri: dataUri });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});