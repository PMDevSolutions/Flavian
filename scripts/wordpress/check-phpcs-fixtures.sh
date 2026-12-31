#!/bin/bash
# Proves that Flavian's PHPCS rulesets reject unsanitized request input.
#
# WordPress-Extra does not include the sniff that flags raw $_POST/$_GET use
# (WordPress.Security.ValidatedSanitizedInput); each ruleset has to add it
# (issue #226). A ruleset that silently lost the rule would still pass on clean
# code, so this script lints two fixtures that differ in one line:
#
#   tests/fixtures/phpcs/input-unsanitized.php   must be REJECTED, by that sniff
#   tests/fixtures/phpcs/input-sanitized.php     must be ACCEPTED
#
# against every ruleset Flavian ships:
#
#   phpcs.xml.dist                                  themes, mu-plugins, plugins
#   plugins/flavian-starter/.phpcs.xml.dist         the starter plugin
#   .claude/templates/plugin/.phpcs.xml.dist.tmpl   every plugin scaffolded later
#
# The fixtures are copied to a temporary directory first, because the plugin
# rulesets exclude any path that contains "tests/".
#
# Usage: ./scripts/wordpress/check-phpcs-fixtures.sh
# Exit:  0 all rulesets behave, 1 one does not, 2 PHPCS or a file is missing.

set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
PHPCS_BIN="$ROOT/vendor/bin/phpcs"
FIXTURES="$ROOT/tests/fixtures/phpcs"
SNIFF="WordPress.Security.ValidatedSanitizedInput"

RULESETS=(
    "phpcs.xml.dist"
    "plugins/flavian-starter/.phpcs.xml.dist"
    ".claude/templates/plugin/.phpcs.xml.dist.tmpl"
)

if [ ! -f "$PHPCS_BIN" ]; then
    echo "PHPCS is not installed. Run: composer install" >&2
    exit 2
fi

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

for fixture in input-unsanitized.php input-sanitized.php; do
    if [ ! -f "$FIXTURES/$fixture" ]; then
        echo "Missing fixture: tests/fixtures/phpcs/$fixture" >&2
        exit 2
    fi
    cp "$FIXTURES/$fixture" "$WORK/$fixture"
done

failures=0

for ruleset in "${RULESETS[@]}"; do
    if [ ! -f "$ROOT/$ruleset" ]; then
        echo "Missing ruleset: $ruleset" >&2
        exit 2
    fi

    # The template carries {{PLACEHOLDERS}}; fill them in the way the plugin
    # scaffolder does so PHPCS can read it.
    standard="$WORK/ruleset-$(echo "$ruleset" | tr '/.' '--').xml"
    sed -e 's/{{PLUGIN_NAME}}/Fixture Plugin/g' -e 's/{{TEXT_DOMAIN}}/fixture-plugin/g' "$ROOT/$ruleset" > "$standard"

    # --basepath keeps the report readable; -s prints the sniff codes we assert on.
    bad_report="$("$PHPCS_BIN" -q -s --standard="$standard" --basepath="$WORK" "$WORK/input-unsanitized.php" 2>&1)"
    bad_status=$?
    good_report="$("$PHPCS_BIN" -q -s --standard="$standard" --basepath="$WORK" "$WORK/input-sanitized.php" 2>&1)"
    good_status=$?

    ok=1
    if [ "$bad_status" -eq 0 ]; then
        echo "FAIL  $ruleset accepts input-unsanitized.php (raw \$_POST input passes)"
        ok=0
    elif ! printf '%s' "$bad_report" | grep -q "$SNIFF"; then
        echo "FAIL  $ruleset rejects input-unsanitized.php, but not through $SNIFF:"
        printf '%s\n' "$bad_report" | sed 's/^/      /'
        ok=0
    fi
    if [ "$good_status" -ne 0 ]; then
        echo "FAIL  $ruleset rejects input-sanitized.php:"
        printf '%s\n' "$good_report" | sed 's/^/      /'
        ok=0
    fi

    if [ "$ok" -eq 1 ]; then
        echo "ok    $ruleset rejects unsanitized input and accepts sanitized input"
    else
        failures=$((failures + 1))
    fi
done

if [ "$failures" -gt 0 ]; then
    echo ""
    echo "$failures ruleset(s) do not enforce $SNIFF."
    exit 1
fi

echo ""
echo "All ${#RULESETS[@]} rulesets enforce $SNIFF."
