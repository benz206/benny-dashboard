import type { Metadata } from "next";
import Link from "next/link";
import { ContactLine, LegalPage, LegalSection } from "../legal";

export const metadata: Metadata = {
  title: "Terms of service",
  description: "The terms for using the benny Discord bot and dashboard.",
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of service">
      <LegalSection title="Agreement">
        <p>
          These terms cover the benny Discord bot and this dashboard. benny is run by an independent
          operator, called &ldquo;the operator&rdquo; below. By adding benny to a server, using its
          commands or signing in to the dashboard, you agree to these terms and to the{" "}
          <Link href="/privacy" className="text-signal hover:text-signal-bright">
            privacy policy
          </Link>
          . If you don&rsquo;t agree, don&rsquo;t use benny.
        </p>
      </LegalSection>

      <LegalSection title="Discord’s rules still apply">
        <p>
          benny runs on Discord. You must follow Discord&rsquo;s Terms of Service and Community
          Guidelines, including its minimum age, whenever you use it.
        </p>
      </LegalSection>

      <LegalSection title="Acceptable use">
        <p>You agree not to:</p>
        <ul>
          <li>Use benny to harass, threaten, spam or harm anyone.</li>
          <li>Use benny to share or store content that is illegal or that breaks Discord&rsquo;s rules.</li>
          <li>
            Try to disrupt, overload or get around the limits of benny, the dashboard or the services
            they rely on.
          </li>
          <li>Access servers, settings or data you are not permitted to manage.</li>
          <li>Probe for or exploit security weaknesses instead of reporting them.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Server admins">
        <p>
          If you add benny to a server or configure it, you are responsible for how it is set up
          there: who it moderates, what its messages say, and where its logs and alerts go. Let your
          members know if features such as logging or Sentinel process their messages.
        </p>
      </LegalSection>

      <LegalSection title="Your content">
        <p>
          You keep ownership of what you put into benny, such as tags, welcome messages and
          reminders. You give the operator permission to store and process it only as needed to run
          benny for you.
        </p>
      </LegalSection>

      <LegalSection title="No warranty">
        <p>
          benny is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;, without warranties of
          any kind. It may be unavailable, make mistakes or lose data. Automated moderation can miss
          things or act on the wrong message, so don&rsquo;t rely on it as your only safeguard.
        </p>
      </LegalSection>

      <LegalSection title="Limitation of liability">
        <p>
          To the fullest extent the law allows, the operator is not liable for any indirect,
          incidental or consequential damages, or for any loss of data, members or revenue, arising
          from your use of benny or from not being able to use it.
        </p>
      </LegalSection>

      <LegalSection title="Termination">
        <p>
          You can stop using benny at any time by removing it from your server and signing out of the
          dashboard. The operator may block any user or server from benny, or remove it from a
          server, at any time and for any reason, including a breach of these terms. The operator may
          also change or shut down benny or any of its features.
        </p>
      </LegalSection>

      <LegalSection title="Changes">
        <p>
          The operator may update these terms. When that happens, the date at the top of this page
          changes. Continuing to use benny after that means you accept the updated terms.
        </p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>Questions about these terms go to the operator.</p>
        <ContactLine action="get in touch" />
      </LegalSection>
    </LegalPage>
  );
}
