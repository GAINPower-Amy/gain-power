import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';
import { Lightbulb, X, Loader2 } from 'lucide-react';

const CATEGORIES = [
  { value: 'jobs', label: 'Jobs & Careers' },
  { value: 'directories', label: 'Directories' },
  { value: 'community', label: 'Community & Networking' },
  { value: 'learning', label: 'Learning & Training' },
  { value: 'events', label: 'Events' },
  { value: 'mpx', label: 'MPX / Benefits' },
  { value: 'profile', label: 'Profiles' },
  { value: 'messaging', label: 'Messaging' },
  { value: 'other', label: 'Other' }
];

export default function FeatureRequestForm({ user, onSubmitted }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('other');
  const [priority, setPriority] = useState('medium');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please give your idea a title.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await base44.entities.FeatureRequest.create({
        title: title.trim(),
        description: description.trim(),
        category,
        priority,
        author_email: user.email,
        author_name: user.full_name || user.email
      });
      setTitle('');
      setDescription('');
      setCategory('other');
      setPriority('medium');
      setOpen(false);
      onSubmitted?.();
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) {
    return (
      <Button
        onClick={() => setOpen(true)}
        className="bg-black text-white hover:bg-black/80 rounded-full px-6"
      >
        <Lightbulb className="w-4 h-4" /> Submit a Feature Request
      </Button>
    );
  }

  return (
    <div className="bg-white border-2 border-black rounded-2xl p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-black uppercase tracking-tight">New Feature Request</h3>
        <button onClick={() => setOpen(false)} className="p-1 hover:bg-black/5 rounded-lg">
          <X className="w-5 h-5" />
        </button>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="fr-title">Title *</Label>
          <Input
            id="fr-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Save jobs to apply later"
            maxLength={120}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="fr-category">Category</Label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="fr-priority">Priority</Label>
          <Select value={priority} onValueChange={setPriority}>
            <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="fr-desc">Description</Label>
          <Textarea
            id="fr-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the feature, why you want it, and how it would help..."
            rows={4}
            maxLength={2000}
            className="mt-1"
          />
        </div>
        {error && <p className="text-sm text-red-500 font-medium">{error}</p>}
        <div className="flex gap-3">
          <Button type="submit" disabled={submitting} className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full">
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {submitting ? 'Submitting...' : 'Submit Idea'}
          </Button>
          <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-full">Cancel</Button>
        </div>
      </form>
    </div>
  );
}