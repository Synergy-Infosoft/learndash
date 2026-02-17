'use client';

import { useAuth } from '@/context/AuthContext';

interface VideoPlayerProps {
  vimeoVideoId: string;
  title: string;
}

export default function VideoPlayer({ vimeoVideoId, title }: VideoPlayerProps) {
  const { user } = useAuth();

  // Disable right-click on the video container
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  return (
    <div
      className="relative w-full rounded-xl overflow-hidden bg-black"
      onContextMenu={handleContextMenu}
      style={{ aspectRatio: '16/9' }}
    >
      {/* Vimeo iframe embed */}
      {/* 
        Note: For production security, configure domain-level embedding restrictions 
        in your Vimeo account settings to only allow: lmsplatform.com
      */}
      <iframe
        src={`https://player.vimeo.com/video/${vimeoVideoId}?badge=0&autopause=0&player_id=0`}
        className="absolute inset-0 w-full h-full"
        allow="autoplay; fullscreen; picture-in-picture"
        title={title}
        style={{ border: 0 }}
      />

      {/* Dynamic watermark overlay */}
      <div className="absolute inset-0 pointer-events-none select-none z-10">
        <div className="absolute top-4 right-4 text-white/20 text-xs font-mono rotate-[-15deg]">
          {user?.email}
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/10 text-sm font-mono rotate-[-10deg]">
          {user?.email}
        </div>
        <div className="absolute top-1/2 left-8 text-white/5 text-lg font-mono rotate-[-30deg]">
          {user?.email}
        </div>
      </div>
    </div>
  );
}
