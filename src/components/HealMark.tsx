interface HealMarkProps {
  size?: number;
  className?: string;
}

export function HealMark({ size = 32, className = '' }: HealMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <rect width="32" height="32" rx="8" fill="#134F9F" />
      <path
        d="M14 8.5H18V14H23.5V18H18V23.5H14V18H8.5V14H14V8.5Z"
        fill="#FFFFFF"
      />
      <rect x="20.5" y="20.5" width="3" height="3" rx="0.75" fill="#93B8EA" />
    </svg>
  );
}
