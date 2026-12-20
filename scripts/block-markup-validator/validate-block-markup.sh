#!/bin/bash
# Block Markup Validator
# Validates WordPress block comment syntax and HTML class consistency.
#
# Dual-mode, like scripts/wordpress/security-scan.sh:
#
#   1. Hook mode: no arguments, the PostToolUse tool-call JSON on stdin. Checks
#      the one edited file, prints what it finds and ALWAYS exits 0 (advisory).
#
#   2. CLI / CI mode: one or more files or directories as arguments. Checks every
#      .html and .php file under them that sits inside a themes/ directory.
#
#        validate-block-markup.sh themes/my-theme            # advisory, exit 0
#        validate-block-markup.sh --strict themes/my-theme   # exit 1 on any issue
#
# Uses only POSIX grep/sed/awk (no `grep -P`), so it checks the same things on
# macOS as on the Linux CI runners.

ISSUES=0

note() { echo "$1" >&2; ISSUES=$((ISSUES + 1)); }

# Print $2 lines of file $1 starting at line $3.
lines_from() { sed -n "${3},$(( $3 + $2 - 1 ))p" "$1" 2>/dev/null; }

# The value of a string attribute ("backgroundColor":"surface") on a line.
attr_value() { printf '%s\n' "$2" | sed -n 's/.*"'"$1"'"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p'; }

# WordPress kebab-cases preset slugs when it builds class names: 2xl -> 2-xl.
kebab() { printf '%s\n' "$1" | sed -E 's/([a-z])([0-9])/\1-\2/g; s/([0-9])([a-z])/\1-\2/g'; }

# Check that every "<attr>":"<slug>" on a block with markup has its class.
check_preset_class() {
    local file="$1" attr="$2" suffix="$3" line num content slug nearby
    while IFS= read -r line; do
        num=${line%%:*}
        content=${line#*:}
        # Self-closing (dynamic) blocks have no saved HTML to carry the class.
        case "$content" in *'/-->'*) continue ;; esac
        slug=$(attr_value "$attr" "$content")
        [ -n "$slug" ] || continue
        nearby=$(lines_from "$file" 4 "$num")
        if ! printf '%s\n' "$nearby" | grep -q -e "has-${slug}-${suffix}" -e "has-$(kebab "$slug")-${suffix}"; then
            note "  ⚠️  Line $num: $attr \"$slug\" but missing has-${slug}-${suffix} class"
        fi
    done < <(grep -n "\"$attr\"" "$file" 2>/dev/null || true)
}

# Check that every "<attr>":"<slug>" names a preset in the allowed list.
check_preset_exists() {
    local file="$1" attr="$2" allowed="$3" where="$4" slug
    while IFS= read -r slug; do
        [ -n "$slug" ] || continue
        if ! printf '%s\n' "$allowed" | grep -qxF -- "$slug"; then
            note "  ⚠️  $attr \"$slug\" not found in $where"
        fi
    done < <(grep -o "\"$attr\"[[:space:]]*:[[:space:]]*\"[^\"]*\"" "$file" 2>/dev/null \
        | sed 's/.*:[[:space:]]*"\([^"]*\)"$/\1/' | sort -u)
}

check_file() {
    local FILE_PATH="$1"
    local before=$ISSUES

    # --- Check 1: Block nesting ---
    # Walk the block comments in order with a stack, so a closer has to match the
    # block it closes. Self-closing blocks (<!-- wp:name /-->) open nothing.
    local nesting
    nesting=$(grep -oE '<!-- /?wp:[a-z][a-z0-9_/-]*( [^>]*)?-->' "$FILE_PATH" 2>/dev/null | awk '
        {
            closing = ($0 ~ /^<!-- \/wp:/)
            selfclosing = ($0 ~ /\/-->$/)
            name = $0
            sub(/^<!-- \/?wp:/, "", name)
            sub(/[ ].*$/, "", name)
            sub(/-->$/, "", name)
            if (closing) {
                if (depth == 0) { printf "closing wp:%s has no opening block\n", name; bad = 1; exit }
                if (stack[depth] != name) { printf "closing wp:%s where wp:%s is still open\n", name, stack[depth]; bad = 1; exit }
                depth--
            } else if (!selfclosing) {
                stack[++depth] = name
            }
        }
        END { if (!bad && depth > 0) printf "wp:%s is never closed\n", stack[depth] }
    ')
    if [ -n "$nesting" ]; then
        note "  ❌ Unbalanced blocks: $nesting"
    fi

    # --- Checks 2-4: preset attribute without its class ---
    check_preset_class "$FILE_PATH" backgroundColor background-color
    check_preset_class "$FILE_PATH" textColor color
    check_preset_class "$FILE_PATH" fontSize font-size

    # --- Check 5: wp-element-button class on non-button elements ---
    local stray
    stray=$(grep -n 'wp-element-button' "$FILE_PATH" 2>/dev/null | grep -v 'wp-block-button' | head -3)
    if [ -n "$stray" ]; then
        note "  ❌ Found wp-element-button class on non-button element"
        printf '%s\n' "$stray" | sed 's/^/     /' >&2
    fi

    # --- Check 6: Heading level mismatch ---
    local line num content level tag
    while IFS= read -r line; do
        num=${line%%:*}
        content=${line#*:}
        case "$content" in *'/-->'*) continue ;; esac
        level=$(printf '%s\n' "$content" | sed -n 's/.*"level"[[:space:]]*:[[:space:]]*\([0-9]\).*/\1/p')
        [ -n "$level" ] || continue
        tag=$(lines_from "$FILE_PATH" 3 "$num" | grep -o '<h[0-9]' | head -1 | tr -d '<h')
        if [ -n "$tag" ] && [ "$level" != "$tag" ]; then
            note "  ❌ Line $num: Block says level:$level but HTML is <h$tag>"
        fi
    done < <(grep -n '<!-- wp:heading .*"level"' "$FILE_PATH" 2>/dev/null || true)

    # --- Check 7: slugs exist in theme.json (plus the core presets it keeps) ---
    local theme_json=""
    if [[ "$FILE_PATH" =~ ^(.*themes/[^/]+)/ ]]; then
        theme_json="${BASH_REMATCH[1]}/theme.json"
    fi
    if [ -n "$theme_json" ] && [ -f "$theme_json" ] && command -v jq > /dev/null 2>&1; then
        local colors sizes
        colors=$(jq -r '.settings.color.palette[]?.slug // empty' "$theme_json" 2>/dev/null)
        colors="$colors"$'\n'"transparent"
        if [ "$(jq -r '.settings.color.defaultPalette' "$theme_json" 2>/dev/null)" != "false" ]; then
            colors="$colors"$'\n'"black cyan-bluish-gray white pale-pink vivid-red luminous-vivid-orange luminous-vivid-amber light-green-cyan vivid-green-cyan pale-cyan-blue vivid-cyan-blue vivid-purple"
            colors=$(printf '%s\n' "$colors" | tr ' ' '\n')
        fi
        check_preset_exists "$FILE_PATH" backgroundColor "$colors" "theme.json palette"
        check_preset_exists "$FILE_PATH" textColor "$colors" "theme.json palette"

        sizes=$(jq -r '.settings.typography.fontSizes[]?.slug // empty' "$theme_json" 2>/dev/null)
        if [ "$(jq -r '.settings.typography.defaultFontSizes' "$theme_json" 2>/dev/null)" != "false" ]; then
            sizes="$sizes"$'\n'"small"$'\n'"medium"$'\n'"large"$'\n'"x-large"$'\n'"xx-large"
        fi
        check_preset_exists "$FILE_PATH" fontSize "$sizes" "theme.json fontSizes"
    fi

    # --- Summary ---
    local found=$((ISSUES - before))
    if [ "$found" -eq 0 ]; then
        echo "  ✅ Block markup validation passed: $(basename "$FILE_PATH")" >&2
    else
        echo "  ⚠️  $found issue(s) found in $(basename "$FILE_PATH")" >&2
    fi
}

# Only template HTML and pattern PHP files inside a themes/ directory are checked.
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
        echo "usage: validate-block-markup.sh [--strict] <file-or-dir>..." >&2
        exit 2
    fi
    checked=0
    while IFS= read -r -d '' f; do
        is_target "$f" || continue
        checked=$((checked + 1))
        check_file "$f"
    done < <(find "${paths[@]}" -type f \( -name '*.html' -o -name '*.php' \) -print0 2>/dev/null)
    echo "block-markup: $checked file(s) checked, $ISSUES issue(s)" >&2
    if [ "$strict" -eq 1 ]; then
        # A gate that looked at nothing has not passed.
        if [ "$checked" -eq 0 ]; then
            echo "block-markup: no theme .html or .php files under: ${paths[*]}" >&2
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
check_file "$FILE_PATH"
exit 0
