import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';
import { Video, Upload, Link as LinkIcon, X } from 'lucide-react';

export default function VideoInput({ videoLink, onVideoLinkChange, videoFile, onVideoFileChange, recordedBlob, onRecordedBlobChange }) {
  const [isRecording, setIsRecording] = useState(false);
  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const { toast } = useToast();

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      onVideoFileChange(e.target.files[0]);
      onRecordedBlobChange(null);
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
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        onRecordedBlobChange(blob);
        onVideoFileChange(null);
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
    onVideoFileChange(null);
    onRecordedBlobChange(null);
    onVideoLinkChange('');
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    };
  }, []);

  return (
    <div className="w-full">
      <Tabs defaultValue="link" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-4">
          <TabsTrigger value="link"><LinkIcon className="w-4 h-4 mr-2 hidden sm:block" /> Link</TabsTrigger>
          <TabsTrigger value="upload"><Upload className="w-4 h-4 mr-2 hidden sm:block" /> Upload</TabsTrigger>
          <TabsTrigger value="record"><Video className="w-4 h-4 mr-2 hidden sm:block" /> Record</TabsTrigger>
        </TabsList>
        
        <TabsContent value="link" className="space-y-2">
          <Input 
            placeholder="Paste a YouTube, Vimeo, or Loom link here..." 
            value={videoLink || ''}
            onChange={(e) => onVideoLinkChange(e.target.value)}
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
                  <p className="text-sm text-slate-500 mb-4 max-w-sm">Use your camera to record a short video message.</p>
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
  );
}