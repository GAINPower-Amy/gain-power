import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageMeta from '@/components/shared/PageMeta';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Newspaper, Plus, Trash2 } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

export default function AdminHomepage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('stories');

  const { data: stories } = useQuery({ queryKey: ['admin_stories'], queryFn: () => base44.entities.EditorialStory.list() });
  const { data: briefs } = useQuery({ queryKey: ['admin_briefs'], queryFn: () => base44.entities.DailyBriefItem.list() });
  const { data: voices } = useQuery({ queryKey: ['admin_voices'], queryFn: () => base44.entities.FeaturedVoice.list() });

  const deleteStory = useMutation({
    mutationFn: (id) => base44.entities.EditorialStory.delete(id),
    onSuccess: () => { toast({title: "Deleted"}); queryClient.invalidateQueries(['admin_stories']); }
  });

  const createStory = useMutation({
    mutationFn: (data) => base44.entities.EditorialStory.create(data),
    onSuccess: () => { toast({title: "Created"}); queryClient.invalidateQueries(['admin_stories']); }
  });

  const handleCreateDummyStory = () => {
    createStory.mutate({
      title: "New Story Headline " + Math.floor(Math.random() * 100),
      subtitle: "A quick summary of the story goes here.",
      category: "News",
      status: "published",
      homepage_placement: "lead_story",
      priority: 10,
      author: "Editor"
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <PageMeta title="Homepage Curation" />
      <div className="flex items-center justify-between mb-8 border-b pb-4">
        <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3 font-serif">
          <Newspaper className="w-8 h-8 text-blue-600" /> Front Page Curation
        </h1>
        <div className="flex gap-2">
          <Button onClick={handleCreateDummyStory} className="bg-slate-900 text-white hover:bg-slate-800"><Plus className="w-4 h-4 mr-2"/> Add Story</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-1 space-y-2">
          <Button variant={activeTab === 'stories' ? 'default' : 'ghost'} className="w-full justify-start font-bold" onClick={() => setActiveTab('stories')}>Editorial Stories</Button>
          <Button variant={activeTab === 'briefs' ? 'default' : 'ghost'} className="w-full justify-start font-bold" onClick={() => setActiveTab('briefs')}>Daily Brief (Left Rail)</Button>
          <Button variant={activeTab === 'voices' ? 'default' : 'ghost'} className="w-full justify-start font-bold" onClick={() => setActiveTab('voices')}>Featured Voices (Right Rail)</Button>
        </div>

        <div className="md:col-span-3">
          {activeTab === 'stories' && (
            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="bg-slate-50 border-b border-slate-100"><CardTitle className="font-serif">Editorial Stories</CardTitle></CardHeader>
              <CardContent className="p-6 space-y-4">
                {stories?.map(s => (
                  <div key={s.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-xl bg-white shadow-sm">
                    <div>
                      <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest block mb-1">{s.homepage_placement.replace('_', ' ')}</span>
                      <h3 className="font-bold text-slate-900 font-serif">{s.title}</h3>
                      <p className="text-xs text-slate-500 uppercase tracking-wider mt-2">Status: {s.status}</p>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => deleteStory.mutate(s.id)} className="text-red-500 hover:text-red-700 hover:bg-red-50"><Trash2 className="w-4 h-4"/></Button>
                  </div>
                ))}
                {!stories?.length && <p className="text-sm text-slate-500 italic">No stories found. Add one above.</p>}
              </CardContent>
            </Card>
          )}
          {activeTab === 'briefs' && (
            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="bg-slate-50 border-b border-slate-100"><CardTitle className="font-serif">Daily Briefs</CardTitle></CardHeader>
              <CardContent className="p-6">
                {briefs?.map(b => (
                  <div key={b.id} className="p-4 border-b border-slate-100 last:border-0">
                    <h4 className="font-bold text-sm font-serif">{b.headline}</h4>
                  </div>
                ))}
                {!briefs?.length && <p className="text-sm text-slate-500 italic">No brief items found. Add items to populate the left rail.</p>}
              </CardContent>
            </Card>
          )}
          {activeTab === 'voices' && (
            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="bg-slate-50 border-b border-slate-100"><CardTitle className="font-serif">Featured Voices</CardTitle></CardHeader>
              <CardContent className="p-6">
                {voices?.map(v => (
                  <div key={v.id} className="p-4 border-b border-slate-100 last:border-0">
                    <h4 className="font-bold text-sm font-serif">{v.name}</h4>
                  </div>
                ))}
                {!voices?.length && <p className="text-sm text-slate-500 italic">No voices found. Add items to populate the right rail.</p>}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}