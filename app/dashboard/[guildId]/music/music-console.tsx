"use client";

import { useCallback, useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { X } from "lucide-react";
import {
  fetchMusic,
  queueTrack,
  removeQueued,
  setPaused,
  setVolume,
  skipTrack,
  stopPlayback,
} from "./actions";
import { Panel } from "@/components/ui/panel";
import { Badge, StatusDot } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Callout } from "@/components/ui/callout";
import { EmptyState } from "@/components/ui/empty";
import { cn } from "@/components/ui/cn";
import type { ActionResult } from "@/lib/action-result";
import type { MusicState, Track } from "@/lib/api-schema-types";

/** How often the console re-reads the player. */
const POLL_MS = 5000;
/** How often the playhead advances locally between polls. */
const TICK_MS = 1000;

export function MusicConsole({ guildId, initial }: { guildId: string; initial: MusicState }) {
  const [state, setState] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // Local playhead, so the progress bar moves between polls instead of
  // jumping every POLL_MS. Server reads always win.
  const [position, setPosition] = useState(initial.position_ms);
  const [volumeDraft, setVolumeDraft] = useState(initial.volume);
  const [query, setQuery] = useState("");
  // While a volume drag is in flight, polls must not yank the slider back.
  const draggingVolume = useRef(false);

  const apply = useCallback((next: MusicState) => {
    setState(next);
    setPosition(next.position_ms);
    if (!draggingVolume.current) setVolumeDraft(next.volume);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const id = setInterval(async () => {
      const res = await fetchMusic(guildId);
      if (cancelled) return;
      if (res.ok) {
        apply(res.data);
        setError(null);
      } else {
        setError(res.error);
      }
    }, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [guildId, apply]);

  useEffect(() => {
    if (!state.playing || !state.now_playing || state.now_playing.is_stream) return;
    const id = setInterval(() => setPosition((p) => p + TICK_MS), TICK_MS);
    return () => clearInterval(id);
  }, [state.playing, state.now_playing]);

  function run(action: () => Promise<ActionResult<MusicState>>) {
    setError(null);
    startTransition(async () => {
      const res = await action();
      if (res.ok) apply(res.data);
      else setError(res.error);
    });
  }

  function addToQueue(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = query.trim();
    run(async () => {
      const res = await queueTrack(guildId, q);
      if (res.ok) setQuery("");
      return res;
    });
  }

  function removeTrack(position: number, encoded: string) {
    setError(null);
    startTransition(async () => {
      const res = await removeQueued(guildId, position, encoded);
      if (res.ok) return apply(res.data);
      setError(res.error);
      const fresh = await fetchMusic(guildId);
      if (fresh.ok) apply(fresh.data);
    });
  }

  function commitVolume(value: number) {
    draggingVolume.current = false;
    if (value === state.volume) return;
    run(() => setVolume(guildId, value));
  }

  if (!state.available) {
    return (
      <Callout tone="danger" title="Music is unavailable">
        benny has no Lavalink node right now, so nothing can play in any server. Playback will come
        back on its own once the node reconnects.
      </Callout>
    );
  }

  if (!state.connected) {
    return (
      <EmptyState
        title="Not in a voice channel"
        description="benny joins when someone runs /play in Discord. Once it does, this page shows what's playing and lets you queue tracks and drive playback."
      />
    );
  }

  const track = state.now_playing;

  return (
    <div className="space-y-6">
      <Panel title="Now playing" className="space-y-5 p-6">
        {track ? (
          <>
            <div className="flex gap-5">
              {track.artwork_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={track.artwork_url}
                  alt=""
                  className="size-20 shrink-0 rounded-lg object-cover"
                />
              ) : (
                <span className="grid size-20 shrink-0 place-items-center rounded-lg bg-surface-2 text-2xl text-ink-faint">
                  ♪
                </span>
              )}

              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusDot state={state.paused ? "idle" : "signal"} pulse={!state.paused} />
                  <span className="text-xs text-ink-muted">
                    {state.paused ? "Paused" : "Playing"}
                  </span>
                  {track.is_stream ? <Badge tone="danger">live</Badge> : null}
                  <Badge tone="neutral">{track.source}</Badge>
                </div>

                {track.uri ? (
                  <a
                    href={track.uri}
                    target="_blank"
                    rel="noreferrer"
                    className="block truncate text-lg font-semibold text-ink-bright hover:text-signal"
                  >
                    {track.title}
                  </a>
                ) : (
                  <p className="truncate text-lg font-semibold text-ink-bright">
                    {track.title}
                  </p>
                )}
                <p className="truncate text-sm text-ink-muted">{track.author}</p>
                {track.requester_id ? (
                  <p className="font-mono text-[0.6875rem] text-ink-faint">
                    queued by {track.requester_id}
                  </p>
                ) : null}
              </div>
            </div>

            {track.is_stream ? null : (
              <Progress position={position} length={track.length_ms} />
            )}
          </>
        ) : (
          <p className="text-sm text-ink-muted">
            Connected to voice, but nothing is loaded. Add something to the queue below or with{" "}
            <code className="font-mono text-ink">/play</code>.
          </p>
        )}

        <div className="rule-fade" />

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            onClick={() => run(() => setPaused(guildId, !state.paused))}
            disabled={pending || !track}
          >
            {state.paused ? "Resume" : "Pause"}
          </Button>
          <Button
            variant="secondary"
            onClick={() => run(() => skipTrack(guildId))}
            disabled={pending || !track}
          >
            Skip
          </Button>
          <Button
            variant="danger"
            onClick={() => run(() => stopPlayback(guildId))}
            disabled={pending || !track}
          >
            Stop &amp; clear
          </Button>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="volume" className="text-sm text-ink">
              Volume
            </label>
            <span className="font-mono text-xs tabular-nums text-ink-muted">{volumeDraft}%</span>
          </div>
          <input
            id="volume"
            type="range"
            min={1}
            max={100}
            step={1}
            value={volumeDraft}
            disabled={pending}
            onChange={(e) => {
              draggingVolume.current = true;
              setVolumeDraft(Number(e.target.value));
            }}
            onPointerUp={(e) => commitVolume(Number(e.currentTarget.value))}
            onKeyUp={(e) => commitVolume(Number(e.currentTarget.value))}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-surface-2 accent-signal outline-none disabled:opacity-50"
          />
        </div>
      </Panel>

      <Panel className="space-y-4 p-6">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-ink-bright">Up next</p>
          <span className="text-xs text-ink-faint">
            {state.queue_length} track{state.queue_length === 1 ? "" : "s"}
          </span>
        </div>

        <form onSubmit={addToQueue} className="flex gap-2">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search or paste a link"
            aria-label="Song search or link"
          />
          <Button type="submit" variant="secondary" disabled={pending || !query.trim()}>
            Add to queue
          </Button>
        </form>

        {state.queue.length === 0 ? (
          <p className="text-sm text-ink-faint">The queue is empty.</p>
        ) : (
          <ol className="space-y-1.5">
            {state.queue.map((t, i) => (
              <QueueRow
                key={`${t.title}-${i}`}
                index={i + 1}
                track={t}
                disabled={pending}
                onRemove={() => removeTrack(i + 1, t.encoded)}
              />
            ))}
          </ol>
        )}

        {state.queue_length > state.queue.length ? (
          <p className="font-mono text-[0.6875rem] text-ink-faint">
            + {state.queue_length - state.queue.length} more not shown
          </p>
        ) : null}
      </Panel>

      {error ? <Callout tone="danger">{error}</Callout> : null}
    </div>
  );
}

function Progress({ position, length }: { position: number; length: number }) {
  const clamped = Math.min(position, length);
  const pct = length > 0 ? (clamped / length) * 100 : 0;
  return (
    <div className="space-y-1.5">
      <div className="h-1 w-full overflow-hidden rounded-full bg-surface-2">
        <div
          className="h-full rounded-full bg-signal transition-[width] duration-1000 ease-linear"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex justify-between font-mono text-[0.6875rem] tabular-nums text-ink-faint">
        <span>{formatDuration(clamped)}</span>
        <span>{formatDuration(length)}</span>
      </div>
    </div>
  );
}

function QueueRow({
  index,
  track,
  disabled,
  onRemove,
}: {
  index: number;
  track: Track;
  disabled: boolean;
  onRemove: () => void;
}) {
  return (
    <li className="flex items-center gap-3 rounded-md px-2 py-1.5 transition-colors hover:bg-surface-2/50">
      <span className="w-6 shrink-0 text-right font-mono text-xs tabular-nums text-ink-faint">
        {index}
      </span>
      <span className="min-w-0 flex-1 truncate text-sm text-ink">
        {track.title}
        <span className="text-ink-faint"> — {track.author}</span>
      </span>
      <span
        className={cn(
          "shrink-0 font-mono text-[0.6875rem] tabular-nums",
          track.is_stream ? "text-danger" : "text-ink-faint",
        )}
      >
        {track.is_stream ? "LIVE" : formatDuration(track.length_ms)}
      </span>
      <button
        type="button"
        onClick={onRemove}
        disabled={disabled}
        aria-label={`Remove ${track.title} from the queue`}
        className="grid size-6 shrink-0 place-items-center rounded-xs text-ink-faint transition-colors hover:bg-surface-2 hover:text-danger disabled:opacity-50"
      >
        <X className="size-3.5" aria-hidden />
      </button>
    </li>
  );
}

/** `mm:ss`, or `hh:mm:ss` past an hour — matching the bot's own embeds. */
function formatDuration(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}
