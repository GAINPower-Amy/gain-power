import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Loader2 } from 'lucide-react';
import VideoInput from './VideoInput';

export default function ContactForm() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '', videoLink: '' });
  const [videoFile, setVideoFile] = useState(null);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const clearVideo = () => {
    setVideoFile(null);
    setRecordedBlob(null);
    setFormData(prev => ({ ...prev, videoLink: '' }));
  };

  const blobToBase64 = (blob) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      toast({ title: 'Missing fields', description: 'Please fill in your name, email, and message.', variant: 'destructive' });
      return;
    }
    
    setLoading(true);
    try {
      let videoFileUrl = '';
      const videoToUpload = recordedBlob || videoFile;
      
      if (videoToUpload) {
        const base64File = await blobToBase64(videoToUpload);
        const uploadRes = await base44.integrations.Core.UploadFile({ file: base64File });
        videoFileUrl = uploadRes.file_url;
      }

      await base44.functions.invoke('submitContactForm', {
        name: formData.name,
        email: formData.email,
        message: formData.message,
        videoUrl: formData.videoLink,
        videoFileUrl
      });

      toast({ title: 'Success', description: 'Your message has been sent successfully!' });
      
      setFormData({ name: '', email: '', message: '', videoLink: '' });
      clearVideo();
    } catch (err) {
      toast({ title: 'Error', description: err.message || 'Failed to send message.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 shadow-sm">
      <h2 className="text-2xl font-bold mb-6">Contact Us</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" placeholder="Your name" value={formData.name} onChange={handleInputChange} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" placeholder="Your email address" value={formData.email} onChange={handleInputChange} required />
          </div>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="message">Message</Label>
          <Textarea id="message" name="message" placeholder="How can we help?" rows={5} value={formData.message} onChange={handleInputChange} required />
        </div>

        <div className="space-y-4 pt-4 border-t border-slate-100">
          <div>
            <Label className="text-base font-semibold">Attach a Video (Optional)</Label>
            <p className="text-sm text-slate-500 mt-1 mb-4">You can embed a link, upload a file, or record a quick video message right here.</p>
          </div>
          
          <VideoInput 
            videoLink={formData.videoLink}
            onVideoLinkChange={(val) => setFormData({...formData, videoLink: val})}
            videoFile={videoFile}
            onVideoFileChange={setVideoFile}
            recordedBlob={recordedBlob}
            onRecordedBlobChange={setRecordedBlob}
          />
        </div>

        <Button type="submit" className="w-full mt-4" size="lg" disabled={loading}>
          {loading ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Sending Message...</> : 'Send Message'}
        </Button>
      </form>
    </div>
  );
}