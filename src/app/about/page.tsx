import type { Metadata } from "next";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="max-w-prose space-y-8">
      <h1 className="text-xl font-bold">About Jobspecs</h1>
      <Section title="Why it exists">
        <p>Many remote jobs only hire in a few countries, and many junior jobs ask for years of experience. Jobspecs helps you see that before you spend time applying.</p>
      </Section>
      <Section title="What the labels mean">
        <ul className="list-disc space-y-1 pl-5">
          <li><strong>Open:</strong> the post accepts your country and time zone.</li>
          <li><strong>Check time zone:</strong> your country is fine, but the working hours may not match.</li>
          <li><strong>Not open:</strong> your country is not on the post’s list.</li>
          <li><strong>Asks for years:</strong> the job is listed as entry-level, but the post asks for two or more years.</li>
        </ul>
        <p>Simple rules read these from each post, and they can be wrong. A label is not a promise that you can work there legally, so ask the company about visas and contracts.</p>
      </Section>
      <Section title="Stay safe">
        <p>A real employer does not ask you to pay to get a job. Do not send money, bank passwords or ID photos before you have checked the company.</p>
      </Section>
      <Section title="Where jobs come from">
        <p>All jobs come from <a className="text-link" href="https://himalayas.app">Himalayas</a>, and you apply there. We leave out adult work and AI training gigs. Results can be up to an hour old.</p>
      </Section>
      <Section title="Your privacy">
        <p>There is no login and no tracking code. Saved jobs, your country and your theme stay in your browser. Your search is sent to our server and to Himalayas to find jobs. Company logos load from Himalayas.</p>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}
