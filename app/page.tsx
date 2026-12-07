import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import IndexNav from "@/components/layout/IndexNav";
import TopBar from "@/components/layout/TopBar";
import About from "@/components/sections/About";
import Achievements from "@/components/sections/Achievements";
import Activity from "@/components/sections/Activity";
import Contact from "@/components/sections/Contact";
import Experience from "@/components/sections/Experience";
import OpenSource from "@/components/sections/OpenSource";
import Projects from "@/components/sections/Projects";
import Skills from "@/components/sections/Skills";
import CommandMenu from "@/components/ui/CommandMenu";
import HandCursor from "@/components/ui/HandCursor";
import CastleBanner from "@/components/ui/CastleBanner";
import FireflyField from "@/components/ui/FireflyField";
import { portfolioData } from "@/data/portfolio";
import {
  getContributionCalendar,
  getOpenSource,
  getRecentActivity,
  getRepoStats,
} from "@/lib/github";

// GitHub data is refreshed at most once an hour.
export const revalidate = 3600;

export default async function Home() {
  const [calendar, openSource, repoStats, activity] = await Promise.all([
    getContributionCalendar(),
    getOpenSource(),
    getRepoStats(),
    getRecentActivity(6),
  ]);

  const prs = openSource.repos.flatMap((r) =>
    r.prs.map((p) => ({ ...p, repo: r.fullName })),
  );
  const merged = prs.filter((p) => p.state === "merged");
  const open = prs.filter((p) => p.state === "open");
  const upstream = {
    merged: merged.length,
    mergedIn: [...new Set(merged.map((p) => p.repo))],
    open: open.length,
    openIn: [...new Set(open.map((p) => p.repo))],
  };
  // Only count repos where a PR actually merged.
  const shipped = openSource.repos.filter((r) =>
    r.prs.some((p) => p.state === "merged"),
  );
  const topStars = shipped.length
    ? Math.max(...shipped.map((r) => r.stars))
    : null;

  return (
    <>
      <FireflyField />
      <HandCursor />
      <CommandMenu />
      <TopBar />
      <IndexNav />
      <div className="frame relative z-10 mx-auto max-w-[760px]">
        <CastleBanner timeZone={portfolioData.timezone} />
        <Header />
        <main>
          <About
            contributions={calendar?.total ?? null}
            activeDays={calendar?.activeDays ?? null}
            upstream={upstream}
            topStars={topStars && topStars >= 1000 ? topStars : null}
          />
          <Experience />
          <OpenSource repos={openSource.repos} />
          <Projects stats={repoStats?.stats ?? {}} />
          <Activity
            calendar={calendar}
            activity={activity}
            publicRepos={repoStats?.publicRepos ?? null}
          />
          <Skills />
          <Achievements />
          <Contact />
        </main>
        <Footer />
      </div>
    </>
  );
}
