export interface Project {
  id: string;
  name: string;
  stack: string[];
  links: { label: string; href: string }[];
}

export interface FeaturedProject extends Project {
  /** One plain line on what it does. */
  summary: string;
}

const gh = (repo: string) => `https://github.com/Ritesh-ch7/${repo}`;

/** The three projects that get a sector of the lap each. */
export const featured: FeaturedProject[] = [
  {
    id: "speech-emotion",
    name: "Speech Emotion Recognition",
    summary: "Sorts a voice clip into one of eight emotions, from calm to fearful.",
    stack: ["Python", "Keras", "Librosa", "scikit-learn"],
    links: [{ label: "View on GitHub", href: gh("Speech_Emotion_Recognition") }],
  },
  {
    id: "onestore",
    name: "OneStore",
    summary: "File storage with a dashboard that counts every download.",
    stack: ["FastAPI", "AWS S3", "React", "Auth0"],
    links: [
      { label: "Backend", href: gh("OneStore") },
      { label: "Frontend", href: gh("OneStoreFrontend") },
    ],
  },
  {
    id: "full-time-whistle",
    name: "The Full Time Whistle",
    summary: "This website, including the race you're watching.",
    stack: ["Next.js", "TypeScript", "Three.js", "GSAP"],
    links: [{ label: "View on GitHub", href: gh("The-Full-Time-Whistle") }],
  },
];

/** Everything else, listed under the race. */
export const more: Project[] = [
  { id: "face-detection", name: "Face Detection", stack: ["Python", "Computer vision"], links: [{ label: "GitHub", href: gh("Face_Detection") }] },
  { id: "wordle", name: "Wordle", stack: ["Python", "GUI"], links: [{ label: "GitHub", href: gh("The-WORDLE-game") }] },
  { id: "encrypt-decrypt", name: "Encrypt Decrypt", stack: ["Python", "GUI"], links: [{ label: "GitHub", href: gh("Encrypt_Decrypt") }] },
  { id: "address-book", name: "Address Book", stack: ["Java", "GUI"], links: [{ label: "GitHub", href: gh("Address_Book") }] },
  { id: "tic-tac-toe", name: "Tic Tac Toe", stack: ["Python", "GUI"], links: [{ label: "GitHub", href: gh("TIC_TAC_TOE") }] },
];
