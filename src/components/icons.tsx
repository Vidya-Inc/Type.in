import React from 'react';

interface IconProps {
  size?: number;
  className?: string;
  strokeWidth?: number;
}

export const TrayIcon: React.FC<IconProps> = ({ size = 20, className, strokeWidth = 1.75 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M4 13h5l2 3h2l2-3h5" />
    <path d="M5.45 5.11 3 13v6a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6l-2.45-7.89A2 2 0 0 0 16.64 4H7.36a2 2 0 0 0-1.91 1.11Z" />
  </svg>
);

export const CompassIcon: React.FC<IconProps> = ({ size = 20, className, strokeWidth = 1.75 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9" />
    <polygon points="15.5 8.5 13.7 13.7 8.5 15.5 10.3 10.3 15.5 8.5" />
  </svg>
);

export const ArrowLeftIcon: React.FC<IconProps> = ({ size = 19, className, strokeWidth = 1.8 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="m15 18-6-6 6-6" />
  </svg>
);

export const DownloadIcon: React.FC<IconProps> = ({ size = 18, className, strokeWidth = 1.75 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 3v12" />
    <path d="m7 10 5 5 5-5" />
    <path d="M4 19h16" />
  </svg>
);

export const ShareIcon: React.FC<IconProps> = ({ size = 18, className, strokeWidth = 1.75 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 15V3" />
    <path d="m7 8 5-5 5 5" />
    <path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
  </svg>
);

export const PlusIcon: React.FC<IconProps> = ({ size = 20, className, strokeWidth = 1.75 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 5v14" />
    <path d="M5 12h14" />
  </svg>
);

export const TrashIcon: React.FC<IconProps> = ({ size = 16, className, strokeWidth = 1.75 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M4 7h16" />
    <path d="M9 7V4h6v3" />
    <path d="M7 7v12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V7" />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = ({ size = 17, className, strokeWidth = 2 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="m5 13 4 4L19 7" />
  </svg>
);

export const CollapseChevronIcon: React.FC<IconProps & { collapsed?: boolean }> = ({
  size = 17,
  className,
  strokeWidth = 1.8,
  collapsed = false,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    style={{
      transform: collapsed ? 'rotate(180deg)' : 'rotate(0deg)',
      transition: 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)',
    }}
    aria-hidden="true"
  >
    <path d="m15 18-6-6 6-6" />
  </svg>
);

export const SaveBoxIcon: React.FC<IconProps> = ({ size = 17, className, strokeWidth = 1.75 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M4 13h5l1.5 2.5h3L15 13h5" />
    <rect x="4" y="5" width="16" height="15" rx="2.5" />
    <path d="M12 8v4" />
    <path d="m9.5 10.5 2.5 2.5 2.5-2.5" />
  </svg>
);

export const StampIcon: React.FC<IconProps> = ({ size = 17, className, strokeWidth = 1.7 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="2.2" />
    <path d="M12 4.5a2.3 2.3 0 0 1 2.2 3.1A2.3 2.3 0 0 1 17.3 9.8a2.3 2.3 0 0 1 0 4.4 2.3 2.3 0 0 1-3.1 2.2 2.3 2.3 0 0 1-4.4 0 2.3 2.3 0 0 1-3.1-2.2 2.3 2.3 0 0 1 0-4.4 2.3 2.3 0 0 1 3.1-2.2A2.3 2.3 0 0 1 12 4.5Z" />
  </svg>
);

export const FontAaIcon: React.FC<IconProps> = ({ size = 17, className, strokeWidth = 1.75 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M3.5 17 7.5 6l4 11" />
    <path d="M5 13.5h5" />
    <circle cx="17" cy="14" r="3" />
    <path d="M20 11v6" />
  </svg>
);

export const PaperSheetIcon: React.FC<IconProps> = ({ size = 17, className, strokeWidth = 1.75 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M7 4h7l5 5v10a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 6 19V5.5A1.5 1.5 0 0 1 7.5 4Z" />
    <path d="M14 4v5h5" />
  </svg>
);

export const InkDropIcon: React.FC<IconProps> = ({ size = 17, className, strokeWidth = 1.75 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 3.5c3.5 4.6 5.5 7.7 5.5 10.6a5.5 5.5 0 1 1-11 0c0-2.9 2-6 5.5-10.6Z" />
  </svg>
);

export const LampIcon: React.FC<IconProps & { active?: boolean }> = ({
  size = 17,
  className,
  strokeWidth = 1.75,
  active = false,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={active ? 'currentColor' : 'none'}
    fillOpacity={active ? 0.2 : 0}
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M8 5h8l2.5 7H5.5L8 5Z" />
    <path d="M12 12v7" />
    <path d="M8 19h8" />
  </svg>
);

export const SlidersIcon: React.FC<IconProps> = ({ size = 17, className, strokeWidth = 1.75 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M4 7h10" />
    <path d="M18 7h2" />
    <circle cx="16" cy="7" r="2" />
    <path d="M4 17h4" />
    <path d="M12 17h8" />
    <circle cx="10" cy="17" r="2" />
  </svg>
);

export const CloseIcon: React.FC<IconProps> = ({ size = 16, className, strokeWidth = 1.8 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);
