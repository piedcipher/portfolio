export interface NavItem {
  label: string;
  href: string;
  icon: string;
  external?: boolean;
}

/** Always shown in the menu. */
export const nav: NavItem[] = [
  { label: 'Blog', href: '/blog/', icon: 'article' },
  { label: 'Projects', href: '/projects/', icon: 'construction' },
  { label: 'Photos', href: '/photos/', icon: 'photo_camera' },
  { label: 'Pen Fight', href: '/pen-fight/', icon: 'sports_esports' },
  { label: 'Now', href: '/now/', icon: 'schedule' },
];

/** Listed under "More". */
export const more: NavItem[] = [
  { label: 'Animals', href: '/animals/', icon: 'pets' },
  { label: 'Job Board', href: '/flutter-job-board/', icon: 'work_outline' },
  { label: 'Madhyasth Darshan', href: '/madhyasth-darshan/', icon: 'auto_awesome' },
  {
    label: 'Flutter Interview Questions',
    href: 'https://github.com/piedcipher/flutter-interview-questions',
    icon: 'code',
    external: true,
  },
];
