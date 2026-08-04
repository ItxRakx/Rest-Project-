import React, { useEffect, useState } from 'react';
import { Camera, ChevronDown, ChevronRight, Radio, Video } from 'lucide-react';
import { DashboardVideoPlayer } from './DashboardVideoPlayer';
import { usePlayback } from '../contexts/PlaybackContext';

export const CameraSection: React.FC = () => {
  const { 
    isPlaying, 
    currentTime, 
    play, 
    pause, 
    seek, 
    setPlaybackView,
  } = usePlayback();

  const [isCameraGridExpanded, setIsCameraGridExpanded] = useState(false);
  const [isMainVideoExpanded, setIsMainVideoExpanded] = useState(true);
  const [selectedCameraSrc, setSelectedCameraSrc] = useState('https://media.w3.org/2010/05/sintel/trailer.mp4');

  const cameras = [
    { id: 1, src: '/cam-01.mp4' },
    { id: 2, src: '/cam-02.mp4' },
    { id: 3, src: '/cam-03.mp4' },
    { id: 4, src: '/cam-04.mp4' },
    { id: 5, src: '/cam-05.mp4' },
    { id: 6, src: '/cam-06.mp4' },
  ];

  useEffect(() => {
    // Set initial camera source to the first one if available
    if (cameras.length > 0 && selectedCameraSrc === 'https://media.w3.org/2010/05/sintel/trailer.mp4') {
      setSelectedCameraSrc(cameras[0].src);
    }
  }, []);

  // Set playback view to true when this component mounts
  useEffect(() => {
    setPlaybackView(true);
  }, [setPlaybackView]);

  return (
    <section className="material-panel flex w-full flex-col overflow-hidden">
      {/* Header matching FloorPlan for alignment */}
      <button 
        onClick={() => setIsMainVideoExpanded(!isMainVideoExpanded)}
        className="group flex w-full flex-shrink-0 items-center justify-between border-b border-[#e8eaed] bg-white px-5 py-4 text-left transition-colors hover:bg-[#f8f9fa] focus:outline-none"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#00bcd4]/10 text-[#008ba3]">
            <Video className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#3c4043] transition-colors group-hover:text-[#4285f4]">Surveillance</h2>
            <p className="mt-1 text-sm font-medium text-[#5f6368]">Main Camera Feed</p>
          </div>
        </div>
        {isMainVideoExpanded ? <ChevronDown className="text-[#5f6368] group-hover:text-[#4285f4]" /> : <ChevronRight className="text-[#5f6368] group-hover:text-[#4285f4]" />}
      </button>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-[#f8f9fa]">
        <div className={`relative w-full flex-shrink-0 overflow-hidden bg-[#202124] transition-all duration-300 ease-out ${isMainVideoExpanded ? 'h-[520px] max-h-[62vh] opacity-100' : 'h-0 opacity-0'}`}>
          <DashboardVideoPlayer 
            src={selectedCameraSrc}
            showControls={true}
            className="w-full h-full object-cover"
            isPlaying={isPlaying}
            currentTime={currentTime / 1000} // Convert ms to s
            onPlay={play}
            onPause={pause}
            onSeek={(t) => seek(t * 1000)} // Convert s to ms
          />
          <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 rounded-lg border border-white/15 bg-[#202124]/70 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
            <Radio className="h-3.5 w-3.5 text-[#34a853]" />
            Live Feed
          </div>
        </div>
        
        {/* Live Camera Feeds - Repositioned below video player */}
        <div className="flex-shrink-0 overflow-y-auto p-4">
           <button 
             onClick={() => setIsCameraGridExpanded(!isCameraGridExpanded)}
             className="mb-3 flex w-full items-center justify-between rounded-lg border border-[#e8eaed] bg-white px-3 py-2 text-sm font-semibold text-[#3c4043] shadow-[0_2px_8px_rgba(60,64,67,0.06)] transition-colors hover:text-[#4285f4] focus:outline-none"
           >
             <div className="flex items-center gap-2">
               {isCameraGridExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
               <div className="flex items-center gap-2">
                   <Camera size={16} />
                   Live Camera Feeds
                 </div>
             </div>
             <span className="text-xs font-medium text-[#5f6368]">
               {isCameraGridExpanded ? 'Collapse' : 'Expand'}
             </span>
           </button>
           
           <div className={`grid grid-cols-2 gap-3 overflow-hidden transition-all duration-300 ease-out sm:grid-cols-3 ${isCameraGridExpanded ? 'max-h-[820px] opacity-100' : 'max-h-0 opacity-0'}`}>
             {cameras.map((cam) => (
               <div 
                 key={cam.id} 
                 onClick={() => setSelectedCameraSrc(cam.src)}
                 className={`group relative flex aspect-video cursor-pointer items-center justify-center overflow-hidden rounded-lg border bg-[#202124] shadow-[0_2px_12px_rgba(60,64,67,0.08)] transition-all hover:-translate-y-0.5 ${
                   selectedCameraSrc === cam.src ? 'border-[#4285f4] ring-2 ring-[#4285f4]/20' : 'border-[#3c4043] hover:border-[#00bcd4]'
                 }`}
               >
                 <DashboardVideoPlayer 
                   src={cam.src}
                   showControls={false}
                   autoPlay={true}
                   loop={true}
                   muted={true}
                   preload="metadata"
                   objectFit="cover"
                   className={`w-full h-full transition-opacity ${
                     selectedCameraSrc === cam.src ? 'opacity-100' : 'opacity-60 group-hover:opacity-100'
                   }`}
                 />
                 <div className="absolute left-2 top-2 z-10 rounded bg-[#202124]/70 px-1.5 py-0.5 font-mono text-[10px] text-white backdrop-blur-[2px]">
                   CAM-{String(cam.id).padStart(2, '0')}
                 </div>
                 <div className="absolute bottom-2 right-2 z-10 h-2 w-2 animate-pulse rounded-full bg-[#34a853]"></div>
               </div>
             ))}
           </div>
        </div>
      </div>
    </section>
  );
};
