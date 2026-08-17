import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { publicList } from "@/lib/publicContent";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { FolderPlus, Trash2, Edit2, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import OrgCard from "../shared/OrgCard";
import { toast } from "sonner";

export default function MyLists({ userEmail }) {
  const queryClient = useQueryClient();
  const [newListName, setNewListName] = useState("");
  const [newListDesc, setNewListDesc] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingList, setEditingList] = useState(null);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");

  const { data: lists = [] } = useQuery({
    queryKey: ["user-lists", userEmail],
    queryFn: () => base44.entities.SavedList.filter({ user_email: userEmail }),
    enabled: !!userEmail,
  });

  const { data: allOrgs = [] } = useQuery({
    queryKey: ["all-orgs-for-lists"],
    queryFn: () => publicList("Organization", {}, "-created_date", 500),
    enabled: lists.length > 0,
  });

  const createListMutation = useMutation({
    mutationFn: (data) => base44.entities.SavedList.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-lists"] });
      setNewListName("");
      setNewListDesc("");
      setDialogOpen(false);
      toast.success("List created");
    },
  });

  const updateListMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.SavedList.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-lists"] });
      setEditingList(null);
      toast.success("List updated");
    },
  });

  const deleteListMutation = useMutation({
    mutationFn: (id) => base44.entities.SavedList.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-lists"] });
      toast.success("List deleted");
    },
  });

  const removeFromListMutation = useMutation({
    mutationFn: ({ listId, orgId }) => {
      const list = lists.find((l) => l.id === listId);
      const updatedOrgIds = list.org_ids.filter((id) => id !== orgId);
      return base44.entities.SavedList.update(listId, { org_ids: updatedOrgIds });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-lists"] });
      toast.success("Removed from list");
    },
  });

  const handleCreateList = () => {
    if (!newListName.trim()) return;
    createListMutation.mutate({
      user_email: userEmail,
      list_name: newListName.trim(),
      description: newListDesc.trim(),
      org_ids: [],
    });
  };

  const handleUpdateList = (listId) => {
    if (!editName.trim()) return;
    updateListMutation.mutate({
      id: listId,
      data: { list_name: editName.trim(), description: editDesc.trim() },
    });
  };

  const startEdit = (list) => {
    setEditingList(list.id);
    setEditName(list.list_name);
    setEditDesc(list.description || "");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">My Lists</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-2">
              <FolderPlus className="w-4 h-4" /> New List
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New List</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <Input
                placeholder="List name"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                className="rounded-lg"
              />
              <Textarea
                placeholder="Description (optional)"
                value={newListDesc}
                onChange={(e) => setNewListDesc(e.target.value)}
                className="rounded-lg"
                rows={3}
              />
              <Button onClick={handleCreateList} className="w-full">
                Create List
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {lists.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-black/10 rounded-2xl">
          <FolderPlus className="w-12 h-12 mx-auto text-black/20 mb-3" />
          <p className="text-black/40 mb-4">
            No lists yet. Create lists to organize organizations for future projects.
          </p>
          <Button onClick={() => setDialogOpen(true)} size="sm" variant="outline">
            Create Your First List
          </Button>
        </div>
      ) : (
        <div className="space-y-8">
          {lists.map((list) => {
            const listOrgs = allOrgs.filter((org) => list.org_ids?.includes(org.id));
            const isEditing = editingList === list.id;

            return (
              <div key={list.id} className="border border-black/10 rounded-2xl p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    {isEditing ? (
                      <div className="space-y-2">
                        <Input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="rounded-lg font-semibold"
                        />
                        <Textarea
                          value={editDesc}
                          onChange={(e) => setEditDesc(e.target.value)}
                          placeholder="Description"
                          className="rounded-lg text-sm"
                          rows={2}
                        />
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => handleUpdateList(list.id)}>
                            <Check className="w-4 h-4 mr-1" /> Save
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => setEditingList(null)}>
                            <X className="w-4 h-4 mr-1" /> Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <h3 className="font-semibold text-lg flex items-center gap-2">
                          {list.list_name}
                          {list.is_default && (
                            <span className="text-xs bg-[#12ccf7]/10 text-[#12ccf7] px-2 py-0.5 rounded-full">
                              Default
                            </span>
                          )}
                        </h3>
                        {list.description && (
                          <p className="text-sm text-black/50 mt-1">{list.description}</p>
                        )}
                        <p className="text-xs text-black/40 mt-2">
                          {listOrgs.length} organization{listOrgs.length !== 1 ? "s" : ""}
                        </p>
                      </>
                    )}
                  </div>
                  {!isEditing && (
                    <div className="flex gap-2">
                      <Button size="sm" variant="ghost" onClick={() => startEdit(list)}>
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => {
                          if (confirm("Delete this list?")) deleteListMutation.mutate(list.id);
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>

                {listOrgs.length === 0 ? (
                  <p className="text-sm text-black/30 text-center py-8">
                    No organizations in this list yet. Add them from the directory.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {listOrgs.map((org) => (
                      <div key={org.id} className="relative">
                        <button
                          onClick={() => removeFromListMutation.mutate({ listId: list.id, orgId: org.id })}
                          className="absolute top-2 right-2 z-20 bg-white rounded-full p-1.5 shadow-sm hover:bg-red-50 hover:text-red-600 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                        <OrgCard org={org} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}