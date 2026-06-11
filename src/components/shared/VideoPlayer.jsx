import React from 'react';

export default function VideoPlayer({ url, className = '' }) {
  if (!url) return null;

  const getEmbedUrl = (videoUrl) => {
    if (!videoUrl) return null;
    
    // YouTube
    if (videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be')) {
      const videoId = videoUrl.includes('youtu.be') 
        ? videoUrl.split('youtu.be/')[1].split('?')[0]
        : new URL(videoUrl).searchParams.get('v');
      return videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=0&rel=0` : null;
    }
    
    // Vimeo
    if (videoUrl.includes('vimeo.com')) {
      const videoId = videoUrl.split('vimeo.com/')[1].split('?')[0];
      return videoId ? `https://player.vimeo.com/video/${videoId}` : null;
    }
    
    // Loom
    if (videoUrl.includes('loom.com/share/')) {
      const videoId = videoUrl.split('loom.com/share/')[1].split('?')[0];
      return videoId ? `https://www.loom.com/embed/${videoId}` : null;
    }
    
    return null;
  };

  const embedUrl = getEmbedUrl(url);

  return (
    <div className={`relative w-full aspect-video rounded-2xl overflow-hidden bg-black/5 border border-black/10 shadow-sm ${className}`}>
      {embedUrl ? (
        <iframe
          src={embedUrl}
          className="absolute top-0 left-0 w-full h-full"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        ></iframe>
      ) : (
        <video
          src={url}
          className="absolute top-0 left-0 w-full h-full object-cover"
          controls
          playsInline
          preload="metadata"
        />
      )}
    </div>
  );
}