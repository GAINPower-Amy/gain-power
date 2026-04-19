import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import DeliverablesKanbanBoard from "../components/kanban/DeliverablesKanbanBoard";
import { Button } from "@/components/ui/button";

export default function ProjectDashboard() {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    setLoading(true);
    const data = await base44.entities.Project.filter({});
    setProjects(data);
    if (data.length > 0 && !selectedProject) {
      setSelectedProject(data[0]);
    }
    setLoading(false);
  };

  const createDummyProject = async () => {
    const p = await base44.entities.Project.create({
      title: "Sample Project " + Math.floor(Math.random() * 1000),
      status: "in_progress"
    });
    
    await base44.entities.Deliverable.create({
      project_id: p.id,
      title: "Initial Kickoff & Requirements",
      description: "Gather all requirements and define project scope.",
      status: "completed"
    });
    
    await base44.entities.Deliverable.create({
      project_id: p.id,
      title: "Design Mockups",
      description: "Create initial design mockups for the new feature.",
      status: "under_review",
      assigned_to: "designer@example.com"
    });
    
    await base44.entities.Deliverable.create({
      project_id: p.id,
      title: "Database Schema",
      description: "Draft and finalize the database schema.",
      status: "in_progress",
      due_date: new Date(Date.now() + 86400000 * 3).toISOString()
    });
    
    await base44.entities.Deliverable.create({
      project_id: p.id,
      title: "API Endpoints",
      description: "Implement core REST API endpoints.",
      status: "to_do"
    });
    
    await loadProjects();
    setSelectedProject(p);
  };

  if (loading && projects.length === 0) return <div className="text-center py-20"><div className="w-8 h-8 border-4 border-black/20 border-t-black rounded-full animate-spin mx-auto"></div></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 min-h-screen">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black tracking-tight">Project Management</h1>
          <p className="text-sm text-black/50 mt-1">Track deliverables, set milestones, and manage progress.</p>
        </div>
        <Button onClick={createDummyProject} variant="outline" className="shrink-0 bg-white border-black/20 hover:bg-black/5 rounded-full">
          + Create Sample Project
        </Button>
      </div>

      <div className="flex gap-3 mb-8 overflow-x-auto pb-2 scrollbar-hide">
        {projects.map(p => (
          <button
            key={p.id}
            onClick={() => setSelectedProject(p)}
            className={`px-4 py-2 rounded-full border whitespace-nowrap transition-colors text-sm font-medium ${
              selectedProject?.id === p.id 
                ? "bg-black text-white border-black" 
                : "bg-white text-black/70 hover:bg-black/5 hover:text-black border-black/15"
            }`}
          >
            {p.title}
          </button>
        ))}
        {projects.length === 0 && <p className="text-black/40 text-sm italic py-2">No projects active. Create a sample project to get started.</p>}
      </div>

      {selectedProject ? (
        <div>
          <div className="mb-6">
            <h2 className="text-xl font-bold">{selectedProject.title} Deliverables</h2>
          </div>
          <DeliverablesKanbanBoard projectId={selectedProject.id} />
        </div>
      ) : projects.length > 0 ? (
        <div className="text-center py-20 text-black/40 border border-dashed border-black/20 rounded-2xl">
          Select a project to view its Kanban board
        </div>
      ) : null}
    </div>
  );
}