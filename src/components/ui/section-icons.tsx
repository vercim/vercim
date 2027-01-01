import Image from 'next/image';

interface SectionIconsProps {
  icons: { title: string; iconUrl: string; link?: string }[];
  unoptimized?: boolean;
}

export function SectionIcons({ icons, unoptimized }: SectionIconsProps) {
  if (icons.length === 0) return null;

  return (
    <ul className="section-icons" role="list">
      {icons.map(({ title, iconUrl, link }) => {
        const icon = (
          <Image
            className="section-icon"
            src={iconUrl}
            alt={title}
            width={96}
            height={96}
            unoptimized={unoptimized || iconUrl.endsWith('.gif')}
          />
        );

        return (
          <li key={title}>
            {link ? (
              <a data-sound="open" className="block rounded-xl" href={link} target="_blank" rel="noreferrer">
                {icon}
              </a>
            ) : icon}
          </li>
        );
      })}
    </ul>
  );
}
