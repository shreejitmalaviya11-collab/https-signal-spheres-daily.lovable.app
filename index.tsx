import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { EmptySection, FailedSources, SectionHeading } from "@/components/news/SectionHeading";
import { EDITOR_POSTS_SHOWN, EditorPosts } from "@/components/news/EditorPosts";
import { SectionSummary } from "@/components/news/SectionSummary";
import { LeadStory, StoryItem } from "@/components/news/StoryItem";
import { SECTION_LABELS, SECTION_PATHS, SECTIONS } from "@/lib/news";
import { newsQueryOptions } from "@/lib/news.queries";
import { postsQueryOptions } from "@/lib/posts.queries";

const TITLE = "Current Events on Earth — Today's world, tech, business, sport and crime news";
const DESCRIPTION =
  "The day's world affairs, technology, business, sport and crime headlines in one place, refreshed throughout the day.";

export const Route = createFileRoute("/")({
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(newsQueryOptions),
      context.queryClient.ensureQueryData(postsQueryOptions(null, EDITOR_POSTS_SHOWN)),
    ]),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
  errorComponent: () => (
    <main className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
      <EmptySection />
    </main>
  ),
  notFoundComponent: () => (
    <main className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
      <EmptySection />
    </main>
  ),
});

const COLUMNS = SECTIONS.map((section) => ({
  section,
  to: SECTION_PATHS[section],
  more: `All ${SECTION_LABELS[section].toLowerCase()}${section === "crime" ? "" : " stories"}`,
}));

function Index() {
  const { data } = useSuspenseQuery(newsQueryOptions);

  return (
    <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
      <h1 className="sr-only">Today's news: geopolitics, technology, business, sport and crime</h1>
      <EditorPosts section={null} />
      <div className="grid gap-x-14 gap-y-16 lg:grid-cols-2">
        {COLUMNS.map((column, index) => {
          const [lead, ...rest] = data[column.section];
          return (
            <section key={column.section} aria-label={column.more}>
              <SectionHeading section={column.section} />
              <div className="mt-5">
                <SectionSummary section={column.section} />
              </div>
              {lead === undefined ? (
                <EmptySection />
              ) : (
                <>
                  <div className="mt-6 border-b border-border pb-6">
                    <LeadStory story={lead} now={data.fetchedAt} priority={index === 0} />
                  </div>
                  <div className="divide-y divide-border">
                    {rest.slice(0, 5).map((story) => (
                      <StoryItem key={story.id} story={story} now={data.fetchedAt} />
                    ))}
                  </div>
                  <Link
                    to={column.to}
                    className="mt-4 inline-flex items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline"
                  >
                    {column.more}
                    <ArrowRight className="size-4" />
                  </Link>
                </>
              )}
            </section>
          );
        })}
      </div>
      <FailedSources names={data.failedSources} />
    </main>
  );
}
