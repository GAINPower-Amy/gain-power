import React, { useState, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Video, Upload, Link as LinkIcon, X, Loader2 } from 'lucide-react';

export default function ContactForm() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '', videoLink: '' });
  const [videoFile, setVideoFile] = useState(null);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const { toast } = useToast();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setVideoFile(e.target.files[0]);
      setRecordedBlob(null);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        setRecordedBlob(blob);
        setVideoFile(null);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      toast({ title: 'Camera Error', description: 'Could not access camera/microphone.', variant: 'destructive' });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    }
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
          
          <Tabs defaultValue="link" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-4">
              <TabsTrigger value="link"><LinkIcon className="w-4 h-4 mr-2" /> Link</TabsTrigger>
              <TabsTrigger value="upload"><Upload className="w-4 h-4 mr-2" /> Upload</TabsTrigger>
              <TabsTrigger value="record"><Video className="w-4 h-4 mr-2" /> Record</TabsTrigger>
            </TabsList>
            
            <TabsContent value="link" className="space-y-2">
              <Input 
                placeholder="Paste a YouTube, Vimeo, or Loom link here..." 
                name="videoLink"
                value={formData.videoLink}
                onChange={handleInputChange}
              />
            </TabsContent>
            
            <TabsContent value="upload" className="space-y-4">
              <div className="border-2 border-dashed border-slate-200 rounded-lg p-6 flex flex-col items-center justify-center text-center hover:bg-slate-50 transition-colors">
                <Upload className="w-8 h-8 text-slate-400 mb-2" />
                <Label htmlFor="video-upload" className="cursor-pointer font-medium text-primary hover:underline">
                  Click to select a video
                </Label>
                <Input 
                  id="video-upload" 
                  type="file" 
                  accept="video/*" 
                  className="hidden" 
                  onChange={handleFileChange}
                />
                <p className="text-xs text-slate-500 mt-2">Max 10MB recommended.</p>
              </div>
              {videoFile && (
                <div className="flex items-center justify-between bg-slate-50 p-3 rounded-md border border-slate-200">
                  <span className="text-sm font-medium truncate max-w-[200px]">{videoFile.name}</span>
                  <Button type="button" variant="ghost" size="icon" onClick={clearVideo}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="record" className="space-y-4">
              {!recordedBlob ? (
                <div className="space-y-4">
                  {isRecording ? (
                    <div className="space-y-4">
                      <div className="relative rounded-lg overflow-hidden bg-black aspect-video flex items-center justify-center">
                        <video ref={videoRef} autoPlay muted className="h-full w-full object-cover" />
                        <div className="absolute top-4 right-4 flex items-center gap-2 bg-black/50 px-3 py-1 rounded-full backdrop-blur-sm">
                          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                          <span className="text-white text-xs font-medium">Recording</span>
                        </div>
                      </div>
                      <Button type="button" variant="destructive" className="w-full" onClick={stopRecording}>
                        Stop Recording
                      </Button>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-slate-200 rounded-lg p-8 flex flex-col items-center justify-center text-center">
                      <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                        <Video className="w-6 h-6 text-primary" />
                      </div>
                      <h3 className="font-medium mb-1">Record a message</h3>
                      <p className="text-sm text-slate-500 mb-4 max-w-sm">Use your camera to record a short video message for us.</p>
                      <Button type="button" onClick={startRecording}>
                        Start Camera
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-lg overflow-hidden bg-black aspect-video flex items-center justify-center">
                    <video src={URL.createObjectURL(recordedBlob)} controls className="h-full w-full" />
                  </div>
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" className="flex-1" onClick={clearVideo}>
                      Retake Video
                    </Button>
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>

        <Button type="submit" className="w-full mt-4" size="lg" disabled={loading}>
          {loading ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Sending Message...</> : 'Send Message'}
        </Button>
      </form>
    </div>
  );
}