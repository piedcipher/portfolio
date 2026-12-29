export interface Job {
  role: string;
  company: string;
  duration: string;
  description: string;
  url?: string;
  logo?: string;
  links?: { title: string; items: { name: string; url: string }[] }[];
}

const codemagic = {
  company: 'Nevercode HQ / Codemagic',
  url: 'https://codemagic.io',
  logo: 'https://avatars.githubusercontent.com/u/31367575?s=280&v=4',
};

export const jobs: Job[] = [
  {
    role: 'Freelance Software Engineer',
    company: 'Self Employed',
    duration: 'May 2026 - Present',
    description:
      "As a self-employed developer, built websites for a PTFE manufacturer and my sisters' bakery and crochet businesses. I also set up a blog for my own site, contributed to the open-source Flutter SDK, and added Gujarati translations to ente.io. I took a short break during this period and traveled to Hyderabad and Goa.",
    links: [
      {
        title: 'Projects',
        items: [
          { name: 'S Delights', url: 'https://s-delights.netlify.app/' },
          { name: 'Rachana Crocheting', url: 'https://rachana-crocheting.netlify.app/' },
          { name: '079 Club', url: 'https://079club.in/' },
        ],
      },
    ],
  },
  {
    ...codemagic,
    role: 'Developer Support Engineer',
    duration: 'Feb 2026 - Apr 2026',
    description:
      "Resolved 150+ support issues for developers using Codemagic's CI/CD platform. Reproduced failures, read through logs, and debugged signing, dependency and platform-specific build errors across Flutter, iOS and Android. Improved the public Codemagic docs with 7 merged pull requests, and passed common pain points on to the product team.",
    links: [
      {
        title: 'Codemagic docs',
        items: [
          { name: 'Build cache troubleshooting', url: 'https://github.com/codemagic-ci-cd/codemagic-docs/pull/3419' },
          { name: 'Android signing with Gradle and Kotlin', url: 'https://github.com/codemagic-ci-cd/codemagic-docs/pull/3414' },
          { name: 'Google Play publishing', url: 'https://github.com/codemagic-ci-cd/codemagic-docs/pull/3398' },
          {
            name: 'All merged PRs',
            url: 'https://github.com/codemagic-ci-cd/codemagic-docs/pulls?q=is%3Apr+is%3Amerged+author%3Atirth-patel-nc',
          },
        ],
      },
    ],
  },
  {
    ...codemagic,
    role: 'Open Source Software Engineer',
    duration: 'May 2025 - Jan 2026',
    description:
      "Worked with Google's Flutter team on frontline triage, as the first line of review for Flutter bug reports. Triaged around 1,400 issues in flutter/flutter: reproducing bugs, bisecting regressions, spotting duplicates and getting engineers the details they need. Also had 14 pull requests merged across the SDK, packages and docs during the role, part of 100+ merged since 2021.",
    links: [
      {
        title: 'On GitHub',
        items: [
          {
            name: 'Issues triaged',
            url: 'https://github.com/flutter/flutter/issues?q=is%3Aissue+commenter%3Atirth-patel-nc',
          },
          {
            name: 'Merged PRs (piedcipher)',
            url: 'https://github.com/search?q=org%3Aflutter+is%3Apr+is%3Amerged+author%3Apiedcipher&type=pullrequests',
          },
          {
            name: 'Merged PRs (tirth-patel-nc)',
            url: 'https://github.com/search?q=org%3Aflutter+is%3Apr+is%3Amerged+author%3Atirth-patel-nc&type=pullrequests',
          },
        ],
      },
    ],
  },
  {
    role: 'Software Engineer',
    company: 'Multipl Fintech',
    duration: 'Jan 2023 - April 2025',
    url: 'https://multipl.in',
    logo: 'https://framerusercontent.com/images/jcac5XGXYqH10hoPF84nFxvGZh4.png',
    description:
      "Built and maintained core features for Multipl (multipl.xyz), a fintech product in the 'Save Now, Buy Later' and spendvesting category. Led campaigns and feature launches that improved user engagement and long-term savings outcomes.",
    links: [
      {
        title: 'Get the app',
        items: [
          { name: 'App Store', url: 'https://apps.apple.com/in/app/id1518208782' },
          { name: 'Google Play', url: 'https://play.google.com/store/apps/details?id=xyz.multipl.multipl' },
        ],
      },
    ],
  },
  {
    role: 'Software Engineer',
    company: 'SculptSoft',
    duration: 'Oct 2021 - Jan 2023',
    url: 'https://sculptsoft.com',
    description:
      'Developed dashboards for technicians, appraisers, and property owners in the remote property valuation domain. Built a video-calling module using Twilio that integrated seamlessly with Android/iOS AR apps for inspections.',
  },
  {
    role: 'Software Engineer',
    company: 'Stasis Labs',
    duration: 'Nov 2020 - Aug 2021',
    url: 'https://www.linkedin.com/company/stasis-labs',
    description:
      'Contributed to an FDA-regulated and HIPAA compliant Remote Patient Monitoring platform. Built a custom Flutter plugin enabling inter-app IPC with native Android apps (via Messenger and ContentProvider), streaming BLE-based vitals data from Stasis medical monitors.',
  },
  {
    role: 'Software Engineer',
    company: 'Aubergine Solutions',
    duration: 'Dec 2019 - Jun 2020',
    url: 'https://aubergine.co',
    description:
      'Started my career developing a super app with integrated voice assistance features. Collaborated closely with cross-functional teams and wrote technical blogs to share learnings and promote company engineering culture.',
    links: [
      {
        title: 'Blogs',
        items: [
          { name: 'Holden: a certificate generator', url: 'https://www.aubergine.co/insights/introducing-holden-a-certificate-generator-app-using-flutter' },
          { name: 'Platypus: code screenshots on mobile', url: 'https://www.aubergine.co/insights/introducing-platypus-creating-code-screenshots-made-easy-on-mobile' },
          { name: 'Flutter Slider + Emojis', url: 'https://www.aubergine.co/insights/flutter-slider-emojis' },
          { name: 'On Medium', url: 'https://medium.com/@tirth_aubergine' },
        ],
      },
      {
        title: 'Open source',
        items: [
          { name: 'Platypus', url: 'https://github.com/AubergineDevelopers/Platypus' },
          { name: 'Holden', url: 'https://github.com/AubergineDevelopers/Holden' },
          { name: 'Slidermoji', url: 'https://github.com/AubergineDevelopers/Slidermoji' },
          { name: 'Mockstar', url: 'https://github.com/AubergineDevelopers/Mockstar' },
        ],
      },
    ],
  },
];

/** Things made outside of work, listed after the jobs. */
export const sideProjects = [
  {
    name: '079 Club',
    url: 'https://079club.in/',
    description: "A local's guide to Ahmedabad: where to eat, what to see, and day trips.",
  },
  {
    name: 'bruu.in',
    url: 'https://piedcipher.github.io/bruu.in/',
    description: 'How coffee brews: six brewers, animated side by side. Set your dose and brew along in real time.',
  },
];
