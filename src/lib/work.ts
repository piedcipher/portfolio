export interface Job {
  role: string;
  company: string;
  duration: string;
  description: string;
  url?: string;
  logo?: string;
  projects?: { name: string; url: string }[];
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
    projects: [
      { name: 'Teclon Polymer', url: 'https://teclon-polymer.piedcipher-dev.workers.dev/' },
      { name: 'S Delights', url: 'https://s-delights.netlify.app/' },
      { name: 'Rachana Crocheting', url: 'https://rachana-crocheting.netlify.app/' },
    ],
  },
  {
    ...codemagic,
    role: 'Developer Support Engineer',
    duration: 'Feb 2026 - Apr 2026',
    description:
      "Supporting developers using Codemagic's CI/CD platform for Flutter and mobile apps by triaging complex build and deployment issues across Mobile Dev pipelines. Reproduce failures, analyze logs, debug environment and configuration problems, and collaborate with engineering to drive product improvements that enhance build reliability and developer experience.",
  },
  {
    ...codemagic,
    role: 'Open Source Software Engineer',
    duration: 'May 2025 - Jan 2026',
    description:
      "Collaborating with the Flutter team as part of Codemagic's Frontline Triage initiative. I triage and bisect issues for the flutter/flutter (SDK) repository, document findings, and occasionally raise PRs to help improve the developer experience.",
  },
  {
    role: 'Software Engineer',
    company: 'Multipl Fintech',
    duration: 'Jan 2023 - April 2025',
    url: 'https://multipl.in',
    logo: 'https://framerusercontent.com/images/jcac5XGXYqH10hoPF84nFxvGZh4.png',
    description:
      "Built and maintained core features for Multipl (multipl.xyz), a fintech product in the 'Save Now, Buy Later' and spendvesting category. Led campaigns and feature launches that improved user engagement and long-term savings outcomes.",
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
      'Contributed to an FDA-regulated and HIPPA compliant Remote Patient Monitoring platform. Built a custom Flutter plugin enabling inter-app IPC with native Android apps (via Messenger and ContentProvider), streaming BLE-based vitals data from Stasis medical monitors.',
  },
  {
    role: 'Software Engineer',
    company: 'Aubergine Solutions',
    duration: 'Dec 2019 - Jun 2020',
    url: 'https://aubergine.co',
    description:
      'Started my career developing a super app with integrated voice assistance features. Collaborated closely with cross-functional teams and wrote technical blogs to share learnings and promote company engineering culture.',
  },
];

/** Things made outside of work, listed after the jobs. */
export const sideProjects = [
  {
    name: '079 Club',
    url: 'https://079club.in/',
    description: "A local's guide to Ahmedabad: where to eat, what to see, and day trips.",
  },
];
