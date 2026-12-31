<?php
/**
 * PHPCS fixture: request input that is checked, unslashed and sanitized.
 *
 * Every Flavian PHPCS ruleset must accept this file. Its twin,
 * input-unsanitized.php, differs in one line and must be rejected.
 * See scripts/wordpress/check-phpcs-fixtures.sh.
 *
 * @package Flavian
 */

/**
 * Reads one field from a posted form.
 *
 * @return string The sanitized field value, or an empty string.
 */
function flavian_phpcs_fixture_read_field() {
	if ( ! isset( $_POST['flavian_nonce'] ) ) {
		return '';
	}

	if ( ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['flavian_nonce'] ) ), 'flavian_fixture' ) ) {
		return '';
	}

	if ( ! isset( $_POST['field'] ) ) {
		return '';
	}

	$value = sanitize_text_field( wp_unslash( $_POST['field'] ) );

	return $value;
}
