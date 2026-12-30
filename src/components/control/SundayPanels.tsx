"use client";

import React, { useEffect, useRef, useState } from "react";
import { clsx } from "clsx";
import { CHURCH } from "@/config/church";
import { showCue, updateSunday, useStageState, type Announcement, type SundayCue } from "@/lib/stageState";
import { lookupPassage, partReference, splitPassage, type Passage } from "@/lib/bible";
import {
  deleteSermon,
  exportSermons,
  importSermons,
  newSermonId,
  nextSunday,
  pointsToText,
  saveSermon,
  textToPoints,
  useSermons,
  type Sermon,
} from "@/lib/sermons";
import { btn, input, Panel } from "./ui";

/** One-line description of a cue, for the header and "on screen" labels. */
export function describeCue(cue: SundayCue): string {
  switch (cue.kind) {
    case "logo":
      return "Logo";
    case "countdown":
      return "Pre-service countdown";
    case "blank":
      return "Blank";
    case "title":
      return `Title: ${cue.title}`;
    case "scripture":
      return `${cue.reference}${cue.part ? ` (${cue.part})` : ""}`;
    case "point":
      return `${cue.label ? `${cue.label}: ` : ""}${cue.text}`;
    case "text":
      return cue.title;
  }
}

/* ---------- Screen: logo / countdown / blank, service time, announcements ---------- */

export const SundayScreenPanel: React.FC = () => {
  const { sunday } = useStageState();
  const cue = sunday.cue;
  const [draft, setDraft] = useState<Announcement>({ title: "", body: "" });

  const addAnnouncement = () => {
    if (!draft.title.trim()) return;
    updateSunday({
      announcements: [...sunday.announcements, { title: draft.title.trim(), body: draft.body?.trim() || undefined }],
    });
    setDraft({ title: "", body: "" });
  };

  const removeAnnouncement = (i: number) =>
    updateSunday({ announcements: sunday.announcements.filter((_, j) => j !== i) });

  const moveAnnouncement = (i: number, d: -1 | 1) => {
    const list = [...sunday.announcements];
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    updateSunday({ announcements: list });
  };

  return (
    <Panel title="Sunday screen">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["logo", "Logo"],
            ["countdown", "Pre-service countdown"],
            ["blank", "Blank"],
          ] as const
        ).map(([kind, label]) => (
          <button key={kind} onClick={() => showCue({ kind })} className={btn(cue.kind === kind ? "active" : "default")}>
            {label}
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm text-neutral-400">
        On screen: <span className="text-gold">{describeCue(cue)}</span>
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <label className="text-sm text-neutral-400" htmlFor="service-start">
          Service starts at
        </label>
        <input
          id="service-start"
          type="time"
          value={sunday.serviceStart}
          onChange={(e) => e.target.value && updateSunday({ serviceStart: e.target.value })}
          className={clsx(input, "w-36")}
        />
        <span className="text-xs text-neutral-500">The countdown shows “{CHURCH.sunday.welcome}” when it reaches zero.</span>
      </div>

      <div className="mt-6 border-t border-neutral-800 pt-5">
        <h3 className="mb-1 text-xs uppercase tracking-[0.2em] text-neutral-400">Announcements</h3>
        <p className="mb-3 text-xs text-neutral-500">
          These rotate under the pre-service countdown every {CHURCH.sunday.announcementSeconds}s. “Show” puts one on
          screen on its own.
        </p>
        <div className="space-y-2">
          {sunday.announcements.map((a, i) => (
            <div
              key={i}
              className="flex items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2"
            >
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm text-neutral-200">{a.title}</div>
                {a.body && <div className="truncate text-xs text-neutral-500">{a.body}</div>}
              </div>
              <button onClick={() => moveAnnouncement(i, -1)} className={btn("default")} title="Move up">
                ↑
              </button>
              <button onClick={() => moveAnnouncement(i, 1)} className={btn("default")} title="Move down">
                ↓
              </button>
              <button onClick={() => showCue({ kind: "text", title: a.title, body: a.body })} className={btn("default")}>
                Show
              </button>
              <button onClick={() => removeAnnouncement(i)} className={btn("default")} title="Remove">
                ✕
              </button>
            </div>
          ))}
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
          <input
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            onKeyDown={(e) => e.key === "Enter" && addAnnouncement()}
            placeholder="Announcement — e.g. Youth meeting"
            className={input}
          />
          <input
            value={draft.body}
            onChange={(e) => setDraft({ ...draft, body: e.target.value })}
            onKeyDown={(e) => e.key === "Enter" && addAnnouncement()}
            placeholder="Details (optional) — e.g. Saturday 4 PM, main hall"
            className={input}
          />
          <button onClick={addAnnouncement} disabled={!draft.title.trim()} className={btn("primary")}>
            Add
          </button>
        </div>
      </div>
    </Panel>
  );
};

/* ---------- Sermon library + run ---------- */

function blankSermon(id: string): Sermon {
  return { id, date: nextSunday(), title: "", scriptures: [], points: [] };
}

export const SermonPanel: React.FC = () => {
  const sermons = useSermons();
  const [selectedId, setSelectedId] = useState<string>("");
  const [notice, setNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const selected = selectedId ? (sermons.find((s) => s.id === selectedId) ?? blankSermon(selectedId)) : null;

  const onImport = async (file: File | undefined) => {
    if (!file) return;
    try {
      const n = await importSermons(file);
      setNotice(`Imported ${n} sermon${n === 1 ? "" : "s"}.`);
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Could not read that file.");
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <Panel title="Sermon">
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className={clsx(input, "w-auto min-w-64 flex-1")}
        >
          <option value="">Choose a sermon…</option>
          {sermons.map((s) => (
            <option key={s.id} value={s.id}>
              {s.date} — {s.title || "(untitled)"}
            </option>
          ))}
        </select>
        <button onClick={() => setSelectedId(newSermonId())} className={btn("default")}>
          New
        </button>
        <button onClick={exportSermons} disabled={sermons.length === 0} className={btn("default")} title="Download all sermons as a file">
          Export
        </button>
        <button onClick={() => fileRef.current?.click()} className={btn("default")} title="Load sermons from an exported file">
          Import
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => onImport(e.target.files?.[0])}
        />
      </div>
      {notice && <p className="mt-2 text-sm text-gold">{notice}</p>}

      {selected ? (
        <SermonEditor
          key={selected.id}
          initial={selected}
          isSaved={sermons.some((s) => s.id === selected.id)}
          onDeleted={() => setSelectedId("")}
        />
      ) : (
        <p className="mt-4 text-sm text-neutral-500">
          Sermons are saved in this browser. Prepare them on the laptop that runs the service, or move them with
          Export / Import.
        </p>
      )}
    </Panel>
  );
};

const SermonEditor: React.FC<{ initial: Sermon; isSaved: boolean; onDeleted: () => void }> = ({
  initial,
  isSaved,
  onDeleted,
}) => {
  const [date, setDate] = useState(initial.date);
  const [title, setTitle] = useState(initial.title);
  const [series, setSeries] = useState(initial.series ?? "");
  const [preacher, setPreacher] = useState(initial.preacher ?? "");
  const [mainReference, setMainReference] = useState(initial.mainReference ?? "");
  const [scripturesText, setScripturesText] = useState(initial.scriptures.join("\n"));
  const [pointsText, setPointsText] = useState(pointsToText(initial.points));

  const current: Sermon = {
    id: initial.id,
    date,
    title: title.trim(),
    series: series.trim() || undefined,
    preacher: preacher.trim() || undefined,
    mainReference: mainReference.trim() || undefined,
    scriptures: scripturesText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean),
    points: textToPoints(pointsText),
  };
  const dirty = !isSaved || JSON.stringify(normalize(current)) !== JSON.stringify(normalize(initial));

  return (
    <div className="mt-4 space-y-3">
      <div className="grid gap-2 sm:grid-cols-[10rem_1fr]">
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={input} />
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Sermon title" className={input} />
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <input value={series} onChange={(e) => setSeries(e.target.value)} placeholder="Series (optional)" className={input} />
        <input value={preacher} onChange={(e) => setPreacher(e.target.value)} placeholder="Preacher (optional)" className={input} />
        <input
          value={mainReference}
          onChange={(e) => setMainReference(e.target.value)}
          placeholder="Main text, e.g. John 3:16"
          className={input}
        />
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="text-xs text-neutral-500">
          Scriptures (one reference per line)
          <textarea
            value={scripturesText}
            onChange={(e) => setScripturesText(e.target.value)}
            rows={5}
            placeholder={"John 3:16\nRomans 8:28-39\nPsalm 23"}
            className={clsx(input, "mt-1 font-mono text-sm")}
          />
        </label>
        <label className="text-xs text-neutral-500">
          Points (one per line, optional “ | reference”)
          <textarea
            value={pointsText}
            onChange={(e) => setPointsText(e.target.value)}
            rows={5}
            placeholder={"God loves the world | John 3:16\nGod gave His Son\nWhosoever believes has life"}
            className={clsx(input, "mt-1 text-sm")}
          />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => saveSermon(current)}
          disabled={!current.title || !dirty}
          className={btn("primary")}
        >
          {dirty ? "Save" : "Saved"}
        </button>
        {isSaved && (
          <button
            onClick={() => {
              if (confirm(`Delete “${initial.title}”?`)) {
                deleteSermon(initial.id);
                onDeleted();
              }
            }}
            className={btn("default")}
          >
            Delete
          </button>
        )}
        {dirty && current.title && <span className="text-xs text-amber-300">Unsaved changes</span>}
      </div>

      <SermonRun sermon={current} />
    </div>
  );
};

/** Compare sermons ignoring undefined-vs-missing differences. */
function normalize(s: Sermon) {
  return JSON.parse(JSON.stringify(s));
}

/** The running order: title card, each scripture (in screen-sized parts), each point. */
const SermonRun: React.FC<{ sermon: Sermon }> = ({ sermon }) => {
  const cue = useStageState().sunday.cue;
  if (!sermon.title && sermon.scriptures.length === 0 && sermon.points.length === 0) return null;

  return (
    <div className="mt-2 border-t border-neutral-800 pt-4">
      <h3 className="mb-3 text-xs uppercase tracking-[0.2em] text-neutral-400">Run the sermon</h3>
      <div className="space-y-3">
        {sermon.title && (
          <CueButton
            active={cue.kind === "title" && cue.title === sermon.title}
            onClick={() =>
              showCue({
                kind: "title",
                title: sermon.title,
                series: sermon.series,
                preacher: sermon.preacher,
                reference: sermon.mainReference,
              })
            }
            label="Title card"
            text={sermon.title}
          />
        )}

        {sermon.scriptures.map((ref, i) => (
          <ScriptureCues key={`${i}:${ref}`} reference={ref} />
        ))}

        {sermon.points.map((p, i) => {
          const label = `Point ${i + 1}`;
          return (
            <CueButton
              key={i}
              active={cue.kind === "point" && cue.text === p.text}
              onClick={() => showCue({ kind: "point", label, text: p.text, reference: p.reference })}
              label={label + (p.reference ? ` · ${p.reference}` : "")}
              text={p.text}
            />
          );
        })}
      </div>
    </div>
  );
};

const CueButton: React.FC<{ active: boolean; onClick: () => void; label: string; text: string }> = ({
  active,
  onClick,
  label,
  text,
}) => (
  <button
    onClick={onClick}
    className={clsx(
      "block w-full rounded-lg border px-3 py-2 text-left transition",
      active ? "border-gold bg-gold/15" : "border-neutral-800 bg-neutral-900 hover:border-neutral-600",
    )}
  >
    <div className="text-xs text-neutral-500">{label}</div>
    <div className="truncate text-sm text-neutral-100">{text}</div>
  </button>
);

type Lookup = { status: "loading" } | { status: "error"; message: string } | { status: "ok"; passage: Passage };

function usePassage(reference: string): Lookup {
  const [result, setResult] = useState<{ ref: string; lookup: Lookup } | null>(null);
  useEffect(() => {
    let alive = true;
    lookupPassage(reference).then(
      (passage) => alive && setResult({ ref: reference, lookup: { status: "ok", passage } }),
      (e) =>
        alive &&
        setResult({ ref: reference, lookup: { status: "error", message: e instanceof Error ? e.message : String(e) } }),
    );
    return () => {
      alive = false;
    };
  }, [reference]);
  return result && result.ref === reference ? result.lookup : { status: "loading" };
}

/** A looked-up passage, split into parts that fit the screen, each one a cue. */
const ScriptureCues: React.FC<{ reference: string }> = ({ reference }) => {
  const lookup = usePassage(reference);
  const cue = useStageState().sunday.cue;

  if (lookup.status === "loading") {
    return <div className="rounded-lg border border-neutral-800 px-3 py-2 text-sm text-neutral-500">{reference} — loading…</div>;
  }
  if (lookup.status === "error") {
    return (
      <div className="rounded-lg border border-red-900 bg-red-950/30 px-3 py-2 text-sm text-red-300">
        {reference} — {lookup.message}
      </div>
    );
  }

  const { passage } = lookup;
  const parts = splitPassage(passage.verses);
  return (
    <div className="rounded-lg border border-neutral-800 bg-neutral-900/60 p-2">
      <div className="mb-2 px-1 text-xs text-neutral-400">
        {passage.reference} · {passage.translation}
        {parts.length > 1 && ` · ${parts.length} screens`}
      </div>
      <div className="space-y-1">
        {parts.map((verses, i) => {
          const ref = partReference(passage.book, verses);
          const part = parts.length > 1 ? `${i + 1}/${parts.length}` : undefined;
          return (
            <CueButton
              key={ref}
              active={cue.kind === "scripture" && cue.reference === ref}
              onClick={() =>
                showCue({ kind: "scripture", reference: ref, verses, translation: passage.translation, part })
              }
              label={ref + (part ? ` · ${part}` : "")}
              text={verses.map((v) => v.text).join(" ")}
            />
          );
        })}
      </div>
    </div>
  );
};

/* ---------- Quick scripture (any time, not tied to a sermon) ---------- */

export const QuickScripturePanel: React.FC = () => {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string | null>(null);
  const [manualRef, setManualRef] = useState("");
  const [manualText, setManualText] = useState("");
  const [manualTranslation, setManualTranslation] = useState("NKJV");

  const showManual = () => {
    if (!manualRef.trim() || !manualText.trim()) return;
    showCue({
      kind: "scripture",
      reference: manualRef.trim(),
      verses: [{ chapter: 0, verse: 0, text: manualText.trim() }],
      translation: manualTranslation.trim(),
    });
  };

  return (
    <Panel title="Quick scripture">
      <div className="flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && query.trim() && setActive(query.trim())}
          placeholder="Look up (KJV), e.g. Jn 14:1-6 or Psalm 91"
          className={input}
        />
        <button onClick={() => query.trim() && setActive(query.trim())} disabled={!query.trim()} className={btn("primary")}>
          Look up
        </button>
      </div>
      {active && (
        <div className="mt-3">
          <ScriptureCues key={active} reference={active} />
        </div>
      )}

      <details className="mt-5 border-t border-neutral-800 pt-4">
        <summary className="cursor-pointer text-xs uppercase tracking-[0.2em] text-neutral-400">
          Other translation (type or paste the text)
        </summary>
        <div className="mt-3 space-y-2">
          <div className="grid gap-2 sm:grid-cols-[1fr_8rem]">
            <input
              value={manualRef}
              onChange={(e) => setManualRef(e.target.value)}
              placeholder="Reference, e.g. Isaiah 43:19"
              className={input}
            />
            <input
              value={manualTranslation}
              onChange={(e) => setManualTranslation(e.target.value)}
              placeholder="NKJV"
              className={input}
            />
          </div>
          <textarea
            value={manualText}
            onChange={(e) => setManualText(e.target.value)}
            rows={3}
            placeholder="Verse text"
            className={clsx(input, "text-sm")}
          />
          <button onClick={showManual} disabled={!manualRef.trim() || !manualText.trim()} className={btn("primary")}>
            Show
          </button>
        </div>
      </details>
    </Panel>
  );
};
