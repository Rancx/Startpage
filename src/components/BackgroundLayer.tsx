import React from 'react';
import { useConfigStore } from '../stores/configStore';

const BackgroundLayer: React.FC = () => {
  const type = useConfigStore((s) => s.config.background.type);
  const color = useConfigStore((s) => s.config.background.color);
  const imageUrl = useConfigStore((s) => s.config.background.imageUrl);
  const videoUrl = useConfigStore((s) => s.config.background.videoUrl);
  const fillMode = useConfigStore((s) => s.config.background.fillMode);
  const brightness = useConfigStore((s) => s.config.background.brightness);
  const blur = useConfigStore((s) => s.config.background.blur);
  const maskOpacity = useConfigStore((s) => s.config.background.maskOpacity);
  const videoMuted = useConfigStore((s) => s.config.background.videoMuted);
  const videoLoop = useConfigStore((s) => s.config.background.videoLoop);

  const filter = `brightness(${brightness}) blur(${blur}px)`;

  const bgStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    filter,
  };

  if (type === 'image' && imageUrl) {
    bgStyle.backgroundImage = `url(${imageUrl})`;
    bgStyle.backgroundSize = fillMode;
    bgStyle.backgroundPosition = 'center';
    bgStyle.backgroundRepeat = 'no-repeat';
  } else {
    bgStyle.backgroundColor = color;
  }

  return (
    <>
      <div style={bgStyle} />
      {type === 'video' && videoUrl && (
        <video
          key={videoUrl}
          src={videoUrl}
          autoPlay
          loop={videoLoop}
          muted={videoMuted}
          playsInline
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: fillMode as 'cover' | 'contain' | 'fill',
            filter,
          }}
        />
      )}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundColor: `rgba(0,0,0,${maskOpacity})` }}
      />
    </>
  );
};

export { BackgroundLayer };
