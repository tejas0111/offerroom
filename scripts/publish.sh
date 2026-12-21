#!/usr/bin/env bash
# Publish OfferRoom to GitHub and print the post + submit links.
# Needs a logged-in GitHub CLI: `gh auth login` first.
# Usage: scripts/publish.sh [repo-name]
set -euo pipefail

REPO_NAME="${1:-offerroom}"
cd "$(dirname "$0")/.."

SUBMIT="https://www.burnthechat.com/"
DEADLINE="Dec 21, 07:59 UTC (Dec 20, 11:59 PM PT)"

if ! gh auth status >/dev/null 2>&1; then
  cat <<EOF
GitHub CLI is not signed in, so the repo cannot be created from here.

Do this instead (2 commands):
  gh auth login          # once
  scripts/publish.sh     # or: gh repo create $REPO_NAME --public --source=. --remote=origin --push

Submit page: $SUBMIT
Deadline:    $DEADLINE
EOF
  exit 1
fi

if git remote get-url origin >/dev/null 2>&1; then
  git push -u origin main
else
  gh repo create "$REPO_NAME" --public --source=. --remote=origin --push
fi

REPO_URL="$(gh repo view --json url -q .url)"

TWEET="$(python3 - "$REPO_URL" <<'PY'
import sys, urllib.parse
url = sys.argv[1]
text = (
    "Most AI job-offer advice is a wall of text. OfferRoom (my @openuidev #BurnTheChat build) "
    "answers with a working room: your market percentile from live Monid comps, a counter whose "
    "sliders move the package, and the email that asks. "
)
print("https://twitter.com/intent/tweet?text=" + urllib.parse.quote(text) + "&url=" + urllib.parse.quote(url))
PY
)"

cat <<EOF

Repo:        $REPO_URL
Post on X:   $TWEET
LinkedIn:    post it publicly with the repo link and tag @OpenUI (OpenUI)
Submit page: $SUBMIT
Deadline:    $DEADLINE

The entry needs BOTH: the live public post tagging @openuidev, and the build saved on burnthechat.com.
EOF
