import Footer from "@/components/layout/Footer";
import Sidebar from "@/components/layout/Sidebar";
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
import { getContributionCalendar, getOpenSource, getRecentActivity, getRepoStats } from "@/lib/github";

// GitHub data is refreshed at most once an hour.
export const revalidate = 3600;

export default async function Home() {
  const [calendar, openSource, repoStats, activity] = await Promise.all([
    getContributionCalendar(),
    getOpenSource(),
    getRepoStats(),
    getRecentActivity(6),
  ]);

  const prs = openSource.repos.flatMap((r) => r.prs.map((p) => ({ ...p, repo: r.fullName })));
  const merged = prs.filter((p) => p.state === "merged");
  const open = prs.filter((p) => p.state === "open");
  const upstream = {
    merged: merged.length,
    mergedIn: [...new Set(merged.map((p) => p.repo))],
    open: open.length,
    openIn: [...new Set(open.map((p) => p.repo))],
  };
  // Only count repos where a PR actually merged.
  const shipped = openSource.repos.filter((r) => r.prs.some((p) => p.state === "merged"));
  const topStars = shipped.length ? Math.max(...shipped.map((r) => r.stars)) : null;

  return (
    <>
      <FireflyField />
      <HandCursor />
      <CommandMenu />
      <div className="relative z-10 mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <TopBar />
        <div className="pt-3 lg:pt-10">
          <CastleBanner timeZone={portfolioData.timezone} />
        </div>
      </div>
      <div className="relative z-10 mx-auto max-w-[1280px] px-5 sm:px-8 lg:grid lg:grid-cols-[minmax(340px,420px)_minmax(0,720px)] lg:justify-between lg:gap-16 lg:px-12">
        <Sidebar />
        <div className="min-w-0">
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
            <Activity calendar={calendar} activity={activity} publicRepos={repoStats?.publicRepos ?? null} />
            <Skills />
            <Achievements />
            <Contact />
          </main>
          <Footer />
        </div>
      </div>
    </>
  );
}
