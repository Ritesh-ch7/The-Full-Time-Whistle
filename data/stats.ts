export interface Stat {
  label: string;
  value: string;
  suffix?: string;
}

export const humanStats: Stat[] = [
  { label: "Matches Watched", value: "500", suffix: "+" },
  { label: "F1 Races Watched", value: "200", suffix: "+" },
  { label: "Tactics Shouted at the TV", value: "9,000", suffix: "+" },
];

export const technicalStats: Stat[] = [
  { label: "Years in ML", value: "3" },
  { label: "“It Works on My Machine”", value: "100", suffix: "%" },
  { label: "Models That Worked First Time", value: "0" },
  { label: "Cups of Coffee", value: "∞" },
];
