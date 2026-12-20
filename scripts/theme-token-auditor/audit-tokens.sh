#!/bin/bash
# Theme Token Auditor
# Detects hardcoded values that should use theme.json tokens.
#
# Dual-mode, like scripts/wordpress/security-scan.sh:
#
#   1. Hook mode: no arguments, the PostToolUse tool-call JSON on stdin. Audits
#      the one edited file, prints what it finds and ALWAYS exits 0 (advisory).
#
#   2. CLI / CI mode: one or more files or directories as arguments. Audits every
#      .html and .php file under them that sits inside a themes/ directory.
#
#        audit-tokens.sh themes/my-theme            # advisory, exit 0
#        audit-tokens.sh --strict themes/my-theme   # exit 1 on any hardcoded value
#
# Uses only POSIX grep (no `grep -P`), so it audits the same things on macOS as
# on the Linux CI runners.

ISSUES=0

# Count the matches of an extended regex in a file (several per line count).
count_matches() { grep -oE -- "$1" "$2" 2>/dev/null | wc -l | tr -d '[:space:]'; }

audit_file() {
    local FILE_PATH="$1"
    local BASENAME before=$ISSUES n
    BASENAME=$(basename "$FILE_PATH")

    # --- Check 1: Hardcoded hex colors in style attributes ---
    # Match hex colors in style="" attributes (not in block comment JSON)
    n=$(grep -c 'style="[^"]*#[0-9A-Fa-f]\{3,8\}' "$FILE_PATH" 2>/dev/null)
    n=${n:-0}
    if [ "$n" -gt 0 ]; then
        echo "  ⚠️  $BASENAME: $n hardcoded hex color(s) in style attributes" >&2
        grep -n 'style="[^"]*#[0-9A-Fa-f]\{3,8\}' "$FILE_PATH" 2>/dev/null | head -3 | sed 's/^/     /' >&2
        ISSUES=$((ISSUES + n))
    fi

    # --- Check 2: Hardcoded hex colors in block JSON (outside of border-color which is acceptable) ---
    n=$(grep -oE '<!-- wp:[^>]+"[^"]*#[0-9A-Fa-f]{6}[^"]*"' "$FILE_PATH" 2>/dev/null | grep -v '"border"' | wc -l | tr -d '[:space:]')
    if [ "$n" -gt 0 ]; then
        echo "  ⚠️  $BASENAME: $n hardcoded hex color(s) in block JSON attributes" >&2
        ISSUES=$((ISSUES + n))
    fi

    # --- Check 3: Hardcoded pixel spacing (padding/margin/gap declarations, not border-width) ---
    n=$(count_matches 'style="[^"]*(padding|margin|gap)[a-z-]*:[^;"]*[0-9]px' "$FILE_PATH")
    if [ "$n" -gt 0 ]; then
        echo "  ⚠️  $BASENAME: $n hardcoded px spacing value(s) — should use var(--wp--preset--spacing--XX)" >&2
        ISSUES=$((ISSUES + n))
    fi

    # --- Check 4: Hardcoded font-size in styles ---
    n=$(count_matches 'style="[^"]*font-size:[[:space:]]*[0-9.]+px' "$FILE_PATH")
    if [ "$n" -gt 0 ]; then
        echo "  ⚠️  $BASENAME: $n hardcoded font-size(s) — should use fontSize preset slug" >&2
        ISSUES=$((ISSUES + n))
    fi

    # --- Check 5: Hardcoded font-family in styles ---
    n=$(count_matches 'style="[^"]*font-family:' "$FILE_PATH")
    if [ "$n" -gt 0 ]; then
        echo "  ⚠️  $BASENAME: $n hardcoded font-family — should use fontFamily preset slug" >&2
        ISSUES=$((ISSUES + n))
    fi

    # --- Summary ---
    local found=$((ISSUES - before))
    if [ "$found" -eq 0 ]; then
        echo "  ✅ Token audit passed: $BASENAME (zero hardcoded values)" >&2
    else
        echo "  ⚠️  Token audit: $found hardcoded value(s) in $BASENAME" >&2
    fi
}

# Only template/pattern files inside a themes/ directory are audited.
is_target() { [[ "$1" =~ themes/.*\.(html|php)$ ]] && [ -f "$1" ]; }

# --- CLI / CI mode -----------------------------------------------------------
if [ $# -gt 0 ]; then
    strict=0
    paths=()
    for arg in "$@"; do
        case "$arg" in
            --strict|--ci) strict=1 ;;
            *) paths+=("$arg") ;;
        esac
    done
    if [ ${#paths[@]} -eq 0 ]; then
        echo "usage: audit-tokens.sh [--strict] <file-or-dir>..." >&2
        exit 2
    fi
    audited=0
    while IFS= read -r -d '' f; do
        is_target "$f" || continue
        audited=$((audited + 1))
        audit_file "$f"
    done < <(find "${paths[@]}" -type f \( -name '*.html' -o -name '*.php' \) -print0 2>/dev/null)
    echo "token-audit: $audited file(s) audited, $ISSUES hardcoded value(s)" >&2
    if [ "$strict" -eq 1 ]; then
        # A gate that looked at nothing has not passed.
        if [ "$audited" -eq 0 ]; then
            echo "token-audit: no theme .html or .php files under: ${paths[*]}" >&2
            exit 2
        fi
        [ "$ISSUES" -eq 0 ] || exit 1
    fi
    exit 0
fi

# --- Hook mode (Claude Code PostToolUse) -------------------------------------
INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty' 2>/dev/null)

is_target "$FILE_PATH" || exit 0
audit_file "$FILE_PATH"
exit 0
