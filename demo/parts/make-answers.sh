#!/usr/bin/env bash
# Bundles the live site's real chat answer engine into demo/parts/answers.js, so the preview answers
# the same way with no server. Run from the repository root:
#   bash demo/parts/make-answers.sh [source-root]
# source-root defaults to this folder. Point it at a checkout of another branch to take its answers.
set -e
SRC="${1:-.}"
SRC="$(cd "$SRC"; pwd -W 2>/dev/null || pwd)"
ENTRY="$(mktemp -d)/entry.ts"
cat > "$ENTRY" <<EOF
import { buildKb, SUGGESTIONS } from '$SRC/portfolio-v5/src/data/chat-kb.ts';
import { resolveTurn, type KbEntry } from '$SRC/functions/_lib/faq-match.ts';
const kb = buildKb();
/* the same choice of opening line as functions/api/chat.ts */
function voice(entry: KbEntry, question: string): string {
  const alts = entry.alts;
  if (!alts || alts.length === 0) return entry.answer;
  let h = 5381;
  for (const ch of \`\${entry.id}|\${question.toLowerCase().trim()}\`) h = ((h << 5) + h + ch.charCodeAt(0)) | 0;
  const i = Math.abs(h) % (alts.length + 1);
  if (i === 0) return entry.answer;
  const lines = entry.answer.split('\n');
  lines[0] = alts[i - 1];
  return lines.join('\n');
}
export const suggestions = SUGGESTIONS.map((s) => s.q);
export function ask(question: string, context: string | null, seen: string[]) {
  const turn = resolveTurn(kb.entries, question.slice(0, 500), context, seen);
  if (turn.repeat) return { answer: "That's the answer just above.\n- Ask about a different detail, or pick one of the suggestions below", id: turn.repeat.id, followups: turn.repeat.followups ?? [], topic: turn.repeat.project ?? null };
  if (turn.hits.length) {
    const hit = turn.hits[0];
    return { answer: turn.hits.map((h) => voice(h, question)).join('\n\n'), id: hit.id, followups: hit.followups ?? [], topic: hit.project ?? null };
  }
  return { answer: voice(kb.fallback, question), id: null, followups: kb.fallback.followups ?? [], topic: null };
}
EOF
ES=portfolio-v5/node_modules/.bin/esbuild
"$ES" "$ENTRY" --bundle --format=iife --global-name=ANSWERS --minify --charset=utf8 --banner:js='/* Made by make-answers.sh from the site sources. Do not edit by hand. */' --outfile=demo/parts/answers.js
