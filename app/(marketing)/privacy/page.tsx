import type { Metadata } from "next";
import { ContactLine, LegalPage, LegalSection } from "../legal";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What the benny Discord bot and dashboard store, why, and how to have it deleted.",
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy">
      <LegalSection title="Overview">
        <p>
          This policy covers the benny Discord bot and this dashboard. benny is run by an independent
          operator, called &ldquo;the operator&rdquo; below. It explains what benny stores, why, who
          else sees it, how long it is kept and how to have it deleted. benny is not affiliated with
          Discord.
        </p>
      </LegalSection>

      <LegalSection title="Server settings">
        <p>
          When a server&rsquo;s admins configure benny, it stores those settings against the
          server&rsquo;s id: command prefixes, welcome and goodbye messages and embeds, autoroles,
          sticky roles, automod, anti-raid, Sentinel, Decancer, levels, starboard and moderation
          settings, and the webhook URL used for event logging.
        </p>
      </LegalSection>

      <LegalSection title="Data about members">
        <p>Some features store data linked to a Discord user id:</p>
        <ul>
          <li>
            <strong>Moderation cases:</strong> the action, the member and moderator ids, the reason,
            when it happened and when it expires. Temporary bans and mutes are tracked until they
            lift.
          </li>
          <li>
            <strong>Sticky roles:</strong> the roles a member held when they left, so they can be
            restored on rejoin, if the server turned sticky roles on.
          </li>
          <li>
            <strong>Levels:</strong> each member&rsquo;s XP in each server.
          </li>
          <li>
            <strong>Starboard:</strong> the ids of starred messages, their starboard copies and their
            star counts.
          </li>
          <li>
            <strong>Giveaways:</strong> the prize, host, channel and message, and the user ids of
            everyone who entered.
          </li>
          <li>
            <strong>Tags:</strong> each tag&rsquo;s name, content, creator and use count.
          </li>
          <li>
            <strong>AFK:</strong> your AFK note and when you set it.
          </li>
          <li>
            <strong>Reminders:</strong> the reminder text, when it is due and how many reminders you
            have.
          </li>
          <li>
            <strong>User settings:</strong> your timezone if you set one, your premium tier, any
            premium key you redeemed, and whether the operator has blocked you from using benny.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Messages">
        <p>
          benny reads messages in channels it can see so it can respond to commands, award XP, run
          automod and notice mentions of AFK members. It does not save ordinary chat messages to its
          database. Recent messages are held in memory so that event logging can show what a message
          said before it was edited or deleted. If a server turns logging on, those edits and
          deletions, including their content, are posted to the webhook the server chose.
        </p>
        <p>
          If a server turns Sentinel on, the text of messages in that server is sent to an external
          toxicity-scoring service that returns a score. Flagged messages may be reposted to the
          server&rsquo;s Sentinel alert channel.
        </p>
      </LegalSection>

      <LegalSection title="Other services">
        <p>Some commands send what you give them to a third party:</p>
        <ul>
          <li>
            <strong>Translate</strong> sends the text to Google Translate.
          </li>
          <li>
            <strong>OCR</strong> sends the image to OCR.space. If the text it finds is too long for
            one Discord message, it is uploaded to mystb.in, a paste site, and the link is posted.
          </li>
          <li>
            <strong>Dictionary</strong> sends the word to the Free Dictionary API.
          </li>
          <li>
            <strong>Music</strong> runs through a Lavalink server operated for benny, which fetches
            audio from the source you link or search.
          </li>
        </ul>
        <p>Everything benny does also goes through Discord, under Discord&rsquo;s own policies.</p>
      </LegalSection>

      <LegalSection title="The dashboard">
        <p>
          You sign in with Discord. The dashboard asks only for the <strong>identify</strong> and{" "}
          <strong>guilds</strong> scopes: your user id, username and avatar, and the list of servers
          you are in, which it uses to show the ones you can manage. That information, along with the
          access and refresh tokens Discord issues at sign-in, lives in an encrypted session cookie in
          your browser. Only the dashboard&rsquo;s server can read the tokens; it uses them to re-read
          your server list about every five minutes, so changes to your permissions take effect. The
          dashboard has no database of its own. Signing out deletes the cookie.
        </p>
        <p>
          Changes you make are sent to benny with your Discord user id, which benny checks against its
          block list and records in its log alongside the server and the kind of change.
        </p>
      </LegalSection>

      <LegalSection title="How long data is kept">
        <ul>
          <li>Reminders are deleted once they are delivered, or when you delete them.</li>
          <li>AFK notes are deleted when you next send a message.</li>
          <li>Prefixes are deleted when benny is removed from a server.</li>
          <li>
            Giveaway entries are deleted when you leave a giveaway. Starboard records are deleted when
            a post drops below the threshold.
          </li>
          <li>
            Everything else is kept until a server&rsquo;s admins or moderators remove it, or it is
            deleted on request. Moderators can delete individual cases, and the settings reset command
            clears a server&rsquo;s prefixes, welcome, goodbye, logging and Sentinel settings.
          </li>
          <li>Log entries are kept until the operator clears them.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Deleting your data">
        <p>
          You can delete your own reminders with the reminders command. Server admins can change or
          clear their server&rsquo;s settings from the dashboard or with commands. To have anything
          else deleted, such as your user settings, your XP, or every record benny holds about you or
          your server, contact the operator with your Discord user id or server id. Requests are
          handled by hand, and the operator may confirm that you own the account or server first.
        </p>
        <ContactLine action="request deletion or ask about this policy" />
      </LegalSection>

      <LegalSection title="Changes">
        <p>
          If this policy changes, the date at the top of this page changes with it. Continuing to use
          benny after that means you accept the updated policy.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
