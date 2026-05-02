import React from 'react';
import { useConfigStore } from '../stores/configStore';

export const BackgroundLayer: React.FC = () => {
  const bg = useConfigStore((s) => s.config.background);

  const bgStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    filter: `brightness(${bg.brightness}) blur(${bg.blur}px)`,
  };

  if (bg.type === 'image' && bg.imageUrl) {
    bgStyle.backgroundImage = `url(${bg.imageUrl})`;
    bgStyle.backgroundSize = bg.fillMode;
    bgStyle.backgroundPosition = 'center';
    bgStyle.backgroundRepeat = 'no-repeat';
  } else {
    bgStyle.backgroundColor = bg.color;
  }

  return (
    <>
      <div style={bgStyle} />
      {bg.type === 'video' && bg.videoUrl && (
        <video
          src={bg.videoUrl}
          autoPlay
          loop={bg.videoLoop}
          muted={bg.videoMuted}
          playsInline
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: bg.fillMode as 'cover' | 'contain' | 'fill',
            filter: `brightness(${bg.brightness}) blur(${bg.blur}px)`,
          }}
        />
      )}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundColor: `rgba(0,0,0,${bg.maskOpacity})` }}
      />
    </>
  );
};
