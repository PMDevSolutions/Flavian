<?php
/**
 * PHPCS fixture: request input used without unslashing or sanitizing.
 *
 * Every Flavian PHPCS ruleset must reject this file. Its twin,
 * input-sanitized.php, differs in one line and must be accepted.
 * See scripts/wordpress/check-phpcs-fixtures.sh.
 *
 * @package Flavian
 */

/**
 * Reads one field from a posted form.
 *
 * @return string The raw field value, or an empty string.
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

	$value = $_POST['field'];

	return $value;
}
