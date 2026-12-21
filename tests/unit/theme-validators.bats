#!/usr/bin/env bats
# The theme validators that gate the Theme Validation workflow:
#
#   scripts/wordpress/security-scan.sh
#   scripts/block-markup-validator/validate-block-markup.sh
#   scripts/theme-token-auditor/audit-tokens.sh
#   scripts/theme-token-auditor/check-token-slugs.mjs
#
# Each one must fail on a broken theme and pass on a sound one, and the first
# three must stay advisory (exit 0) when Claude Code runs them as a hook. Before
# this suite the workflow ran them in a way that could never fail (issue #225).

load '../test_helper'

MARKUP="${PROJECT_ROOT}/scripts/block-markup-validator/validate-block-markup.sh"
TOKENS="${PROJECT_ROOT}/scripts/theme-token-auditor/audit-tokens.sh"
SECURITY="${PROJECT_ROOT}/scripts/wordpress/security-scan.sh"
SLUGS="${PROJECT_ROOT}/scripts/theme-token-auditor/check-token-slugs.mjs"

setup() {
    TEST_TEMP_DIR="$(mktemp -d)"
    THEME="$TEST_TEMP_DIR/themes/acme"
    mkdir -p "$THEME/templates" "$THEME/parts" "$THEME/patterns"
    cat > "$THEME/theme.json" <<'JSON'
{
  "version": 3,
  "settings": {
    "color": {
      "defaultPalette": false,
      "palette": [
        { "slug": "surface", "color": "#f5f5f5" },
        { "slug": "brand-blue", "color": "#1d4ed8" }
      ]
    },
    "typography": {
      "defaultFontSizes": false,
      "fontSizes": [
        { "slug": "large", "size": "1.5rem" },
        { "slug": "2xl", "size": "2.5rem" }
      ]
    }
  }
}
JSON
    # A sound template: nested blocks, hyphenated self-closing blocks, presets
    # with their classes, and a preset on a dynamic block that has no markup.
    cat > "$THEME/templates/index.html" <<'HTML'
<!-- wp:template-part {"slug":"header","tagName":"header"} /-->
<!-- wp:group {"tagName":"main","backgroundColor":"surface","layout":{"type":"constrained"}} -->
<main class="wp-block-group has-surface-background-color has-background">
  <!-- wp:post-title {"level":1,"fontSize":"2xl"} /-->
  <!-- wp:heading {"level":3,"textColor":"brand-blue","fontSize":"2xl"} -->
  <h3 class="wp-block-heading has-brand-blue-color has-text-color has-2-xl-font-size">News</h3>
  <!-- /wp:heading -->
  <!-- wp:woocommerce/product-image-gallery /-->
  <!-- wp:group {"style":{"spacing":{"padding":{"top":"var:preset|spacing|50"}}}} -->
  <div class="wp-block-group" style="padding-top:var(--wp--preset--spacing--50)">
    <!-- wp:paragraph {"fontSize":"large"} -->
    <p class="has-large-font-size">Hello</p>
    <!-- /wp:paragraph -->
  </div>
  <!-- /wp:group -->
</main>
<!-- /wp:group -->
<!-- wp:template-part {"slug":"footer","tagName":"footer"} /-->
HTML
    cat > "$THEME/functions.php" <<'PHP'
<?php
add_action( 'after_setup_theme', function () {
	add_theme_support( 'wp-block-styles' );
} );
PHP
}

write_template() { cat > "$THEME/templates/$1"; }

# ---------------------------------------------------------------------------
# Block markup validator
# ---------------------------------------------------------------------------

@test "block markup: a sound theme passes --strict" {
    run "$MARKUP" --strict "$THEME"
    assert_success
    assert_output --partial "0 issue(s)"
}

@test "block markup: an unclosed block fails --strict" {
    write_template broken.html <<'HTML'
<!-- wp:group -->
<div class="wp-block-group">
  <!-- wp:paragraph -->
  <p>Never closed</p>
</div>
<!-- /wp:group -->
HTML
    run "$MARKUP" --strict "$THEME"
    assert_failure 1
    assert_output --partial "Unbalanced blocks"
}

@test "block markup: a closer with no opener fails --strict" {
    write_template broken.html <<'HTML'
<!-- wp:paragraph -->
<p>One</p>
<!-- /wp:paragraph -->
<!-- /wp:group -->
HTML
    run "$MARKUP" --strict "$THEME"
    assert_failure 1
    assert_output --partial "has no opening block"
}

@test "block markup: blocks closed in the wrong order fail --strict" {
    # Two openers and two closers: a plain count would call this balanced.
    write_template broken.html <<'HTML'
<!-- wp:group -->
<!-- wp:columns -->
<!-- /wp:group -->
<!-- /wp:columns -->
HTML
    run "$MARKUP" --strict "$THEME"
    assert_failure 1
    assert_output --partial "wp:columns is still open"
}

@test "block markup: a preset attribute without its class fails --strict" {
    write_template broken.html <<'HTML'
<!-- wp:group {"backgroundColor":"surface"} -->
<div class="wp-block-group">
</div>
<!-- /wp:group -->
HTML
    run "$MARKUP" --strict "$THEME"
    assert_failure 1
    assert_output --partial "missing has-surface-background-color class"
}

@test "block markup: a slug that is not in theme.json fails --strict" {
    write_template broken.html <<'HTML'
<!-- wp:group {"backgroundColor":"hot-pink"} -->
<div class="wp-block-group has-hot-pink-background-color has-background">
</div>
<!-- /wp:group -->
HTML
    run "$MARKUP" --strict "$THEME"
    assert_failure 1
    assert_output --partial "\"hot-pink\" not found in theme.json palette"
}

@test "block markup: a heading level that disagrees with its tag fails --strict" {
    write_template broken.html <<'HTML'
<!-- wp:heading {"level":2} -->
<h4 class="wp-block-heading">Title</h4>
<!-- /wp:heading -->
HTML
    run "$MARKUP" --strict "$THEME"
    assert_failure 1
    assert_output --partial "level:2 but HTML is <h4>"
}

@test "block markup: --strict with nothing to check is an error, not a pass" {
    mkdir -p "$TEST_TEMP_DIR/empty"
    run "$MARKUP" --strict "$TEST_TEMP_DIR/empty"
    assert_failure 2
}

@test "block markup: without --strict the CLI reports and exits 0" {
    write_template broken.html <<'HTML'
<!-- wp:group -->
HTML
    run "$MARKUP" "$THEME"
    assert_success
    assert_output --partial "Unbalanced blocks"
}

@test "block markup: hook mode reports a broken file and still exits 0" {
    write_template broken.html <<'HTML'
<!-- wp:group -->
HTML
    run bash -c "printf '%s' '{\"tool_input\":{\"file_path\":\"$THEME/templates/broken.html\"}}' | '$MARKUP'"
    assert_success
    assert_output --partial "Unbalanced blocks"
}

# ---------------------------------------------------------------------------
# Theme token auditor
# ---------------------------------------------------------------------------

@test "token audit: a sound theme passes --strict" {
    run "$TOKENS" --strict "$THEME"
    assert_success
    assert_output --partial "0 hardcoded value(s)"
}

@test "token audit: a hex colour in a style attribute fails --strict" {
    write_template broken.html <<'HTML'
<!-- wp:group -->
<div class="wp-block-group" style="background-color:#ff0000">
</div>
<!-- /wp:group -->
HTML
    run "$TOKENS" --strict "$THEME"
    assert_failure 1
    assert_output --partial "hardcoded hex color(s) in style attributes"
}

@test "token audit: a hex colour in block JSON fails --strict" {
    write_template broken.html <<'HTML'
<!-- wp:group {"style":{"color":{"background":"#ff0000"}}} -->
<div class="wp-block-group has-background">
</div>
<!-- /wp:group -->
HTML
    run "$TOKENS" --strict "$THEME"
    assert_failure 1
    assert_output --partial "hardcoded hex color(s) in block JSON attributes"
}

@test "token audit: pixel spacing fails --strict" {
    write_template broken.html <<'HTML'
<!-- wp:group -->
<div class="wp-block-group" style="padding-top:24px">
</div>
<!-- /wp:group -->
HTML
    run "$TOKENS" --strict "$THEME"
    assert_failure 1
    assert_output --partial "hardcoded px spacing value(s)"
}

@test "token audit: a pixel border next to preset spacing is not spacing" {
    write_template bordered.html <<'HTML'
<!-- wp:group -->
<div class="wp-block-group" style="margin-top:0;padding-top:var(--wp--preset--spacing--40);border-width:1px">
</div>
<!-- /wp:group -->
HTML
    run "$TOKENS" --strict "$THEME"
    assert_success
}

@test "token audit: a pixel font size in a pattern fails --strict" {
    cat > "$THEME/patterns/cta.php" <<'PHP'
<?php
/**
 * Title: CTA
 * Slug: acme/cta
 */
?>
<!-- wp:paragraph -->
<p style="font-size:18px">Buy now</p>
<!-- /wp:paragraph -->
PHP
    run "$TOKENS" --strict "$THEME"
    assert_failure 1
    assert_output --partial "hardcoded font-size(s)"
}

@test "token audit: --strict with nothing to audit is an error, not a pass" {
    mkdir -p "$TEST_TEMP_DIR/empty"
    run "$TOKENS" --strict "$TEST_TEMP_DIR/empty"
    assert_failure 2
}

@test "token audit: hook mode reports a hardcoded value and still exits 0" {
    write_template broken.html <<'HTML'
<div style="padding-top:24px"></div>
HTML
    run bash -c "printf '%s' '{\"tool_input\":{\"file_path\":\"$THEME/templates/broken.html\"}}' | '$TOKENS'"
    assert_success
    assert_output --partial "hardcoded px spacing value(s)"
}

# ---------------------------------------------------------------------------
# Security scan (the call the workflow makes)
# ---------------------------------------------------------------------------

@test "security scan: a sound theme exits 0" {
    run "$SECURITY" "$THEME"
    assert_success
    assert_output --partial "0 with critical issues"
}

@test "security scan: a theme file that echoes user input exits 2" {
    cat > "$THEME/patterns/unsafe.php" <<'PHP'
<?php
echo $_GET['name'];
PHP
    run "$SECURITY" "$THEME"
    assert_failure 2
    assert_output --partial "1 with critical issues"
}

# ---------------------------------------------------------------------------
# Token slug check
# ---------------------------------------------------------------------------

# A theme.json whose slugs WordPress leaves alone and that collide with nothing.
write_safe_theme_json() {
    cat > "$THEME/theme.json" <<'JSON'
{
  "version": 3,
  "settings": {
    "color": {
      "palette": [
        { "slug": "background", "color": "#ffffff" },
        { "slug": "brand-blue", "color": "#1d4ed8" },
        { "slug": "divider", "color": "#e6e4dd" }
      ]
    },
    "typography": {
      "fontSizes": [
        { "slug": "large", "size": "1.5rem" },
        { "slug": "xx-large", "size": "2.5rem" },
        { "slug": "heading-1", "size": "3.5rem" }
      ]
    },
    "spacing": { "spacingSizes": [ { "slug": "50", "size": "1.5rem" } ] }
  }
}
JSON
}

@test "token slugs: a theme with safe slugs passes" {
    write_safe_theme_json
    run node "$SLUGS" "$THEME"
    assert_success
    assert_output --partial "0 problem(s) in 1 theme.json file(s)"
}

@test "token slugs: a slug WordPress rewrites fails" {
    # The shared fixture has the font size "2xl". Its markup is right for the
    # markup validator (has-2-xl-font-size), but the slug is not the name
    # WordPress uses, which is what this check is for.
    run node "$SLUGS" "$THEME"
    assert_failure 1
    assert_output --partial 'settings.typography.fontSizes "2xl"'
    assert_output --partial 'rewrites this slug to "2-xl"'
    assert_output --partial "--wp--preset--font-size--2-xl"
}

@test "token slugs: a palette slug that collides with a core class fails" {
    write_safe_theme_json
    sed -i.bak 's/"divider"/"border"/' "$THEME/theme.json"
    run node "$SLUGS" "$THEME"
    assert_failure 1
    assert_output --partial 'settings.color.palette "border"'
    assert_output --partial ".has-border-color"
}

@test "token slugs: a theme.json that is not JSON fails" {
    printf '{ "version": 3, ' > "$THEME/theme.json"
    run node "$SLUGS" "$THEME"
    assert_failure 1
    assert_output --partial "is not valid JSON"
}

@test "token slugs: the theme.json path works as well as the directory" {
    write_safe_theme_json
    run node "$SLUGS" "$THEME/theme.json"
    assert_success
}

@test "token slugs: nothing to check is an error, not a pass" {
    mkdir -p "$TEST_TEMP_DIR/empty"
    run node "$SLUGS" "$TEST_TEMP_DIR/empty"
    assert_failure 2
    run node "$SLUGS"
    assert_failure 2
}

@test "validate-theme.sh fails a theme whose slugs WordPress rewrites" {
    # Run from a copy of the project layout so the theme under test is ours.
    mkdir -p "$TEST_TEMP_DIR/project/themes"
    cp -R "$PROJECT_ROOT/scripts" "$TEST_TEMP_DIR/project/scripts"
    cp -R "$THEME" "$TEST_TEMP_DIR/project/themes/acme"
    printf '/*\nTheme Name: Acme\n*/\n' > "$TEST_TEMP_DIR/project/themes/acme/style.css"

    run "$TEST_TEMP_DIR/project/scripts/validate-theme.sh" acme
    assert_failure
    assert_output --partial 'rewrites this slug to "2-xl"'
    assert_output --partial "FAIL: Token slugs: rename the slugs listed above"
}

# ---------------------------------------------------------------------------
# The themes this repository ships
# ---------------------------------------------------------------------------

@test "shipped themes and the starter template pass the token slug check" {
    run node "$SLUGS" "$PROJECT_ROOT"/themes/*/ "$PROJECT_ROOT/.claude/templates/theme"
    assert_success
}

@test "shipped themes pass all three validators" {
    local found=0 dir
    for dir in "$PROJECT_ROOT"/themes/*/; do
        [[ -d "$dir" ]] || continue
        found=1
    done
    [[ "$found" -eq 1 ]] || skip "no themes present in themes/"

    run "$MARKUP" --strict "$PROJECT_ROOT"/themes/*/
    assert_success
    run "$TOKENS" --strict "$PROJECT_ROOT"/themes/*/
    assert_success
    run "$SECURITY" "$PROJECT_ROOT"/themes/*/
    assert_success
}
