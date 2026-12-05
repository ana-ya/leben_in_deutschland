type IconName = "home" | "topics" | "progress" | "settings" | "language" | "alert" | "arrow";

const paths: Record<IconName, string> = {
  home: "M3 10.5 12 3l9 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19.5v-9Zm5 10.5v-6h8v6",
  topics: "M4 5h16M4 12h16M4 19h16",
  progress: "M4 19V9m5 10V5m5 14v-7m5 7V3",
  settings: "M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Zm0-12.2v2m0 14v2M4.6 4.6l1.4 1.4m12 12 1.4 1.4M1.8 12h2m16.4 0h2M4.6 19.4 6 18m12-12 1.4-1.4",
  language: "M4 5h16M4 12h16M4 19h16M8 5a8 8 0 0 0 0 14M16 5a8 8 0 0 1 0 14",
  alert: "M12 3 2.8 20h18.4L12 3Zm0 6v5m0 3h.01",
  arrow: "m8 4 8 8-8 8",
};

export function Icon({ name, label }: { name: IconName; label?: string }) {
  return (
    <svg aria-hidden={label ? undefined : true} aria-label={label} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-6 shrink-0">
      <path d={paths[name]} />
    </svg>
  );
}
