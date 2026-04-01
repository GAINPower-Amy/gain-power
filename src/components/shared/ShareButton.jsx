import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Share2, Check, Linkedin, Twitter, Facebook, Mail, Link as LinkIcon } from 'lucide-react';
import { toast } from 'sonner';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

export default function ShareButton({ title, text, url, className, variant = "outline", size = "sm" }) {
  const [copied, setCopied] = useState(false);
  
  const getShareUrl = () => {
    let targetUrl = url || window.location.href;
    
    // Make relative URLs absolute
    if (url && !url.startsWith('http')) {
      targetUrl = window.location.origin + (url.startsWith('/') ? url : '/' + url);
    }
    
    if (targetUrl.includes('base44') || targetUrl.includes('b44')) {
      try {
        const urlObj = new URL(targetUrl);
        urlObj.hostname = 'gainpower.org';
        urlObj.port = '';
        return urlObj.toString();
      } catch (e) {}
    }
    return targetUrl;
  };
  
  const shareUrl = getShareUrl();
  const shareTitle = title || document.title;
  const shareText = text || shareTitle;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success("Link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error("Failed to copy link");
    }
  };

  const socialLinks = [
    {
      name: "LinkedIn",
      icon: Linkedin,
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`
    },
    {
      name: "X (Twitter)",
      icon: Twitter,
      href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareTitle)}`
    },
    {
      name: "Facebook",
      icon: Facebook,
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`
    },
    {
      name: "Email",
      icon: Mail,
      href: `mailto:?subject=${encodeURIComponent(shareTitle)}&body=${encodeURIComponent(shareText + "\n\n" + shareUrl)}`
    }
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={variant} size={size} className={`gap-2 ${className || ''}`}>
          <Share2 className="w-4 h-4" /> Share
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {socialLinks.map((link) => {
          const Icon = link.icon;
          return (
            <DropdownMenuItem key={link.name} asChild>
              <a href={link.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 cursor-pointer">
                <Icon className="w-4 h-4 text-black/60" /> {link.name}
              </a>
            </DropdownMenuItem>
          );
        })}
        <DropdownMenuItem onClick={copyToClipboard} className="flex items-center gap-2 cursor-pointer">
          {copied ? <Check className="w-4 h-4 text-green-600" /> : <LinkIcon className="w-4 h-4 text-black/60" />} 
          {copied ? "Copied!" : "Copy Link"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}