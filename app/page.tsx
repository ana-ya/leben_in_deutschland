import { loadContent } from "@/lib/content/loader";
import { screenForContent } from "@/lib/app-shell/content-state";
import { SetupScreen } from "@/lib/app-shell/SetupScreen";
import { Shell } from "@/lib/app-shell/Shell";

export default async function Home() {
  const content = await loadContent();
  return screenForContent(content).kind === "setup" ? <SetupScreen /> : <Shell />;
}
