import Image from 'next/image';

type ProjectSlotProps = {
  className?: string;
  media?: { src: string; alt: string };
};

export function ProjectSlot({ className = '', media }: ProjectSlotProps) {
  return (
    <div className={`project-slot ${className}`}>
      {media && (
        <Image
          fill
          className="object-cover"
          src={media.src}
          alt={media.alt}
          sizes="(width < 42.5rem) 45vw, 26vw"
          unoptimized={/\.gif$/i.test(media.src)}
        />
      )}
    </div>
  );
}
