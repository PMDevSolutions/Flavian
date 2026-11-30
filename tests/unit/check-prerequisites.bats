#!/usr/bin/env bats
# Behaviour tests for scripts/check-prerequisites.sh (issue #207).
#
# The script runs against a sandbox PATH: stub tools that print a version
# line, plus symlinks to the handful of system utilities the script needs.
# Nothing here depends on what is installed on the machine running the tests,
# apart from its RAM, disk and OS, so the tests assert on the software
# sections and the summary shape and leave the system results alone.

load '../test_helper'

SCRIPT="${PROJECT_ROOT}/scripts/check-prerequisites.sh"

# Utilities the script calls. The optional ones differ per platform.
SYSTEM_TOOLS="grep sed sort head tail awk df tr cut cat sysctl sw_vers"

setup() {
    TEST_TEMP_DIR="$(mktemp -d)"
    STUB_BIN="${TEST_TEMP_DIR}/bin"
    mkdir -p "$STUB_BIN"

    local tool path
    for tool in $SYSTEM_TOOLS; do
        path="$(command -v "$tool" 2>/dev/null || true)"
        case "$path" in
            /*) ln -s "$path" "${STUB_BIN}/${tool}" ;;
        esac
    done

    stub git      'git version 2.55.0'
    stub claude   '2.1.0 (Claude Code)'
    stub wp       'WP-CLI 2.11.0'
    stub node     'v22.12.0'
    stub php      'PHP 8.3.1 (cli) (built: Jan  1 2026 00:00:00) (NTS)'
    stub composer 'Composer version 2.8.1 2026-01-01 00:00:00'

    # docker: `--version` prints a version, `info` reports the daemon state.
    cat > "${STUB_BIN}/docker" <<'EOF'
#!/bin/bash
case "$1" in
    --version) echo "Docker version 27.3.1, build ce12230" ;;
    info) exit "${STUB_DOCKER_INFO_EXIT:-0}" ;;
esac
EOF

    # gh: `--version` prints two lines, `auth status` names the account.
    cat > "${STUB_BIN}/gh" <<'EOF'
#!/bin/bash
case "$1" in
    --version)
        echo "gh version 2.60.0 (2026-01-01)"
        echo "https://github.com/cli/cli/releases/tag/v2.60.0"
        ;;
    auth)
        echo "github.com"
        echo "${STUB_GH_AUTH_LINE:-  ✓ Logged in to github.com account octocat (keyring)}"
        exit "${STUB_GH_AUTH_EXIT:-0}"
        ;;
esac
EOF
    chmod +x "${STUB_BIN}/docker" "${STUB_BIN}/gh"
}

# stub <name> <version line>: a tool that answers anything with that line.
stub() {
    printf '#!/bin/bash\necho "%s"\n' "$2" > "${STUB_BIN}/$1"
    chmod +x "${STUB_BIN}/$1"
}

# Run the script with only the sandbox on PATH, then drop the color codes so
# the assertions can match "[PASS] Git ..." as it reads on screen.
check_prereqs() {
    run env PATH="$STUB_BIN" "$BASH" "$SCRIPT"
    output="$(printf '%s\n' "$output" | sed $'s/\x1b\\[[0-9;]*m//g')"
}

@test "check-prerequisites.sh parses" {
    run bash -n "$SCRIPT"
    assert_success
}

@test "reads each tool's version from the pipe" {
    check_prereqs
    assert_output --partial "[PASS] Git 2.55.0 (minimum: 2.30.0)"
    assert_output --partial "[PASS] Docker 27.3.1 (daemon running)"
    assert_output --partial "[PASS] Claude Code 2.1.0"
    assert_output --partial "[PASS] GitHub CLI 2.60.0"
    assert_output --partial "[PASS] WP-CLI 2.11.0"
    assert_output --partial "[PASS] Node.js 22.12.0 (minimum: 22.12.0)"
    assert_output --partial "[PASS] PHP 8.3.1"
    assert_output --partial "[PASS] Composer 2.8.1"
    refute_output --partial "version could not be determined"
}

@test "runs every section through to the summary" {
    check_prereqs
    assert_output --partial "REQUIRED SOFTWARE"
    assert_output --partial "REQUIRED ACCOUNTS"
    assert_output --partial "OPTIONAL SOFTWARE"
    assert_output --partial "SYSTEM REQUIREMENTS"
    assert_output --partial "RAM:"
    assert_output --partial "Disk:"
    assert_output --partial "OS:"
    assert_output --partial "Required: 3/3 passed"
    assert_output --partial "Optional: 5/5 installed"
    assert_output --partial "System:   "
    assert_output --partial "Ready to use this template:"
}

@test "a tool below its minimum fails without hiding the later checks" {
    stub git 'git version 2.20.0'
    check_prereqs
    assert_failure 1
    assert_output --partial "[FAIL] Git 2.20.0 (minimum: 2.30.0 required)"
    assert_output --partial "Docker 27.3.1"
    assert_output --partial "Composer 2.8.1"
    assert_output --partial "OS:"
    assert_output --partial "Required: 2/3 passed"
    assert_output --partial "Ready to use this template: NO"
}

@test "a stopped Docker daemon fails without hiding the later checks" {
    STUB_DOCKER_INFO_EXIT=1 check_prereqs
    assert_failure 1
    assert_output --partial "[FAIL] Docker 27.3.1 installed but daemon not running"
    assert_output --partial "Claude Code 2.1.0"
    assert_output --partial "Required: 2/3 passed"
}

@test "missing required tools are all reported in one run" {
    rm "${STUB_BIN}/git" "${STUB_BIN}/docker" "${STUB_BIN}/claude"
    check_prereqs
    assert_failure 1
    assert_output --partial "[FAIL] Git not installed"
    assert_output --partial "[FAIL] Docker not installed"
    assert_output --partial "[FAIL] Claude Code not installed"
    assert_output --partial "Required: 0/3 passed"
    assert_output --partial "Optional: 5/5 installed"
}

@test "missing optional tools are skipped, not failed" {
    rm "${STUB_BIN}/gh" "${STUB_BIN}/wp" "${STUB_BIN}/node" "${STUB_BIN}/php" "${STUB_BIN}/composer"
    check_prereqs
    assert_output --partial "[SKIP] GitHub CLI not installed"
    assert_output --partial "[SKIP] WP-CLI not installed"
    assert_output --partial "[SKIP] Node.js not installed"
    assert_output --partial "[SKIP] PHP not installed"
    assert_output --partial "[SKIP] Composer not installed"
    assert_output --partial "Required: 3/3 passed"
    assert_output --partial "Optional: 0/5 installed"
    refute_output --regexp "\\[FAIL\\] .*not installed"
}

@test "names the GitHub account without grep -P" {
    check_prereqs
    assert_output --partial "GitHub CLI 2.60.0 (logged in as octocat)"
    refute_output --partial "invalid option"
    refute_output --partial "usage: grep"
}

@test "names the GitHub account in the older gh wording" {
    STUB_GH_AUTH_LINE="  ✓ Logged in to github.com as octocat (oauth_token)" check_prereqs
    assert_output --partial "GitHub CLI 2.60.0 (logged in as octocat)"
}

@test "an unauthenticated GitHub CLI still counts as installed" {
    STUB_GH_AUTH_EXIT=1 check_prereqs
    assert_output --partial "[PASS] GitHub CLI 2.60.0 (not authenticated)"
    assert_output --partial "Optional: 5/5 installed"
}
