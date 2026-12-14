import React, { useState } from 'react';
import { User } from 'lucide-react';

interface SpecialistAvatarProps {
  src: string;
  name: string;
  className?: string;
}

export const SpecialistAvatar: React.FC<SpecialistAvatarProps> = ({
  src,
  name,
  className = 'w-full aspect-square',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`${className} bg-slate-100 border border-slate-200 flex flex-col items-center justify-center text-slate-400 select-none`}
        aria-label={name}
      >
        <User className="w-8 h-8 stroke-[1.5]" aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-cover object-top bg-slate-100`}
    />
  );
};
