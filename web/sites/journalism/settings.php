<?php
/**
 * Include the Pantheon-specific settings file.
 *
 * n.b. The settings.pantheon.php file makes some changes
 *      that affect all environments that this site
 *      exists in.  Always include this file, even in
 *      a local development environment, to ensure that
 *      the site settings remain consistent.
 */
include __DIR__ . "/settings.pantheon.php";

/**
 * Skipping permissions hardening will make scaffolding
 * work better, but will also raise a warning when you
 * install Drupal.
 *
 * https://www.drupal.org/project/drupal/issues/3091285
 */
// $settings['skip_permissions_hardening'] = TRUE;
/**
 * Load services definition file.
 */
// $settings['container_yamls'][] = __DIR__ . '/services.yml';
/**
 * If there is a local settings file, then include it
 */
$settings['hash_salt'] = 'T1FhuQjrpyGr_srE6orTRYy7M1fqtkdEbnNMpA_Nig-CBmMjNSDURpfIacT4fNAXCxpjC-nreA';
// $databases['default']['default']['prefix'] = 'journalism_';
$settings['file_private_path'] = 'sites/default/files/journalism/files-private';
$settings['file_public_path'] = 'sites/default/files/journalism/files';
//  $config['system.logging']['error_level'] = 'verbose';

$local_settings = __DIR__ . "/settings.local.php";
if (file_exists($local_settings)) {
  include $local_settings;
}