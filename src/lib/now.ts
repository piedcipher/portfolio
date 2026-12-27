/** Shows the "Open to work" note on the home page. */
export const openToWork = true;

/** The Now page. Change the date whenever you change the list. Text can have Markdown links. */
export const updated = '2026-12-27';

export const now: { title: string; text: string; link?: { label: string; href: string } }[] = [
  { title: 'Work', text: 'Open to work: Flutter, mobile and dev tools. Doing some freelance in between.', link: { label: 'What I did at Codemagic', href: '/blog/26-triage/' } },
  { title: 'Learning', text: 'Rust, Go and DevOps. AI too, goes without saying.' },
  { title: 'Building', text: "This site, [Pen Fight](/pen-fight/), and [079 Club](https://079club.in/), a local's guide to Ahmedabad." },
  { title: 'Playing', text: 'Hay Day, again. The farm is doing fine.', link: { label: 'About the farm', href: '/blog/22-hay-day/' } },
  { title: 'Moving', text: 'Cycling, and getting back to long walks around Ahmedabad.', link: { label: 'Why I got a Fitbit', href: '/blog/21-fitbit/' } },
];
