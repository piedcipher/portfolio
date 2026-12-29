export interface Project {
  name: string;
  kind: string;
  description: string;
  /** What it was made with. */
  made?: string;
  /** The first link is also where the title goes. */
  links: { name: string; url: string }[];
  /** A file in assets/projects. */
  image?: string;
  alt?: string;
  /** How the image sits in its frame: a wide screenshot fills it, a phone screenshot or app icon stands inside it. */
  shape?: 'phone' | 'icon';
  /** Shown instead of an image. */
  stats?: { value: string; label: string }[];
}

/** The Projects page, in order. */
export const projects: Project[] = [
  {
    name: 'Flutter',
    kind: 'Open source',
    description:
      "Google's toolkit for building apps. I've been sending pull requests to the SDK, packages and docs since 2021, and spent nine months as the first line of review for its bug reports.",
    stats: [
      { value: '100+', label: 'pull requests merged' },
      { value: '1,400', label: 'issues triaged' },
    ],
    links: [
      { name: 'Pull requests', url: 'https://github.com/search?q=org%3Aflutter+is%3Apr+is%3Amerged+author%3Apiedcipher&type=pullrequests' },
      { name: 'Issues', url: 'https://github.com/flutter/flutter/issues?q=is%3Aissue+commenter%3Atirth-patel-nc' },
    ],
  },
  {
    name: '079 Club',
    kind: 'Side project',
    description: "A local's guide to Ahmedabad: where to eat, what to see, and day trips. You scroll to drive an auto through the city.",
    image: '079-club.webp',
    alt: 'An auto-rickshaw driving past the Old City on a clay and mirror wall',
    links: [
      { name: 'Website', url: 'https://079club.in/' },
      { name: 'Code', url: 'https://github.com/piedcipher/079club.in' },
    ],
  },
  {
    name: 'bruu.in',
    kind: 'Side project',
    description:
      'How coffee brews: six brewers, animated side by side, from V60 to South Indian filter. Set your dose and brew along in real time.',
    image: 'bruu.webp',
    alt: 'Drawings of a V60, an AeroPress and a moka pot, each partway through a brew',
    links: [
      { name: 'Website', url: 'https://piedcipher.github.io/bruu.in/' },
      { name: 'Code', url: 'https://github.com/piedcipher/bruu.in' },
    ],
  },
  {
    name: 'Multipl',
    kind: 'Work',
    description:
      'A fintech app for saving towards things before you buy them. I built and maintained core features for over two years, and led campaigns and feature launches.',
    made: 'Flutter',
    image: 'multipl.webp',
    alt: 'Multipl app icon',
    shape: 'icon',
    links: [
      { name: 'App Store', url: 'https://apps.apple.com/in/app/id1518208782' },
      { name: 'Google Play', url: 'https://play.google.com/store/apps/details?id=xyz.multipl.multipl' },
    ],
  },
  {
    name: 'S Delights',
    kind: 'Freelance',
    description: "A website for my sister's bakery in Surat, which makes custom cakes, chocolates, brownies and hampers.",
    image: 's-delights.webp',
    alt: 'S Delights home page with its logo and an Order Now button',
    links: [{ name: 'Website', url: 'https://s-delights.netlify.app/' }],
  },
  {
    name: 'Rachana Crocheting',
    kind: 'Freelance',
    description: "A website for my sister's crochet business. Browse the bags, potlis and keychains, then order on WhatsApp.",
    image: 'rachna-crocheting.webp',
    alt: 'Rachana Crocheting home page with photos of crochet bags',
    links: [{ name: 'Website', url: 'https://rachana-crocheting.netlify.app/' }],
  },
  {
    name: 'Platypus',
    kind: 'Open source',
    description: 'Makes code screenshots on your phone. Pick a theme, language and background, then share the image.',
    made: 'Flutter, at Aubergine Solutions',
    image: 'platypus.webp',
    alt: 'Platypus showing a code snippet beside its theme and language settings',
    links: [
      { name: 'Code', url: 'https://github.com/AubergineDevelopers/Platypus' },
      { name: 'Blog post', url: 'https://www.aubergine.co/insights/introducing-platypus-creating-code-screenshots-made-easy-on-mobile' },
    ],
  },
  {
    name: 'Holden',
    kind: 'Open source',
    description: 'Reads names from a spreadsheet and makes a certificate for each one, ready to save or share.',
    made: 'Flutter, at Aubergine Solutions',
    image: 'holden.webp',
    alt: 'Holden showing a finished certificate of completion',
    shape: 'phone',
    links: [
      { name: 'Code', url: 'https://github.com/AubergineDevelopers/Holden' },
      { name: 'Blog post', url: 'https://www.aubergine.co/insights/introducing-holden-a-certificate-generator-app-using-flutter' },
    ],
  },
  {
    name: 'Slidermoji',
    kind: 'Open source',
    description: 'A slider with an emoji that changes as you drag it. A small example of customising Flutter widgets.',
    made: 'Flutter, at Aubergine Solutions',
    image: 'slidermoji.webp',
    alt: 'A blue slider with an emoji above its thumb',
    links: [
      { name: 'Code', url: 'https://github.com/AubergineDevelopers/Slidermoji' },
      { name: 'Blog post', url: 'https://www.aubergine.co/insights/flutter-slider-emojis' },
    ],
  },
];

/** Listed without pictures at the end of the page. */
export const smaller: { name: string; url: string; description: string }[] = [
  { name: 'DartPad Generator', url: 'https://marketplace.visualstudio.com/items?itemName=piedcipher.dartpad-generator', description: 'VS Code extension that makes DartPad snippets.' },
  { name: 'pressable_button', url: 'https://pub.dev/packages/pressable_button', description: 'A 3D button for Flutter that sinks when you press it.' },
  { name: 'and_game', url: 'https://pub.dev/packages/and_game', description: 'Dart package that puts “and” before the last item in a list.' },
  { name: 'Spotimute', url: 'https://chromewebstore.google.com/detail/spotimute/mlkdhplkfffpgfkioemkjagaccinclgc', description: 'Chrome extension that mutes ads on Spotify and Gaana.' },
  { name: 'Bhai Kya Kar Raha Hai Tu', url: 'https://chromewebstore.google.com/detail/bhai-kya-kar-raha-hai-tu/ieogbmemnnfdlkhlnnpfkhiokgaoacdg', description: 'Chrome extension that shows the meme when you open a site you blocked.' },
  { name: 'Mockstar', url: 'https://github.com/AubergineDevelopers/Mockstar', description: 'Flutter example for mocking network calls.' },
];
