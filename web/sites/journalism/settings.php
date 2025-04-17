<?php

/**
 * @file
 * This file just loads the appropriate settings.$environment.php
 */

if (isset($_ENV['AH_SITE_ENVIRONMENT'])) {
  $settings_file = 'settings.' . $_ENV['AH_SITE_ENVIRONMENT'] . '.php';
  /**
   * Acquia Lift Configuration Settings per environment.
   */
  switch ($_ENV['AH_SITE_ENVIRONMENT']) {
    case 'prod':
      // Acquia Lift Settings
      $config['acquia_lift.settings']['credential']['site_id'] = 'ashford_prod';
      // Acquia Content Hub Settings for Prod with fake values (need to be generated from admin/config/services/acquia-contenthub and admin/config/services/acquia-contenthub/webhooks first)
      // Lift must be enabled on production before these settings can be filled out.
      $config['acquia_contenthub.admin_settings']['client_name'] = 'ashford_prod_a882b1c4-5769-4a29-b9e6-1a0b30d7398d';
      $config['acquia_contenthub.admin_settings']['origin'] = '667e2b57-cf2b-4bf3-4e47-0d145058c15a';
      $config['acquia_contenthub.admin_settings']['webhook_uuid'] = '4a9dc36-e069-4bb0-6cc9-792f325e7449';
      $config['acquia_contenthub.admin_settings']['webhook_url'] = 'https://www.ashford.edu/acquia-contenthub/webhook';
      break;

    case 'test':
    case 'dev':
      // Acquia Lift Settings
      $config['acquia_lift.settings']['credential']['site_id'] = 'ashford_non_prod';

      // Acquia Content Hub Settings for Test with fake values (need to be generated from admin/config/services/acquia-contenthub and admin/config/services/acquia-contenthub/webhooks first
      $config['acquia_contenthub.admin_settings']['client_name'] = 'ashford_non_prod';
      $config['acquia_contenthub.admin_settings']['origin'] = '49a605c2-679f-4dd8-41d5-f098168d3cb5';
      //$config['acquia_contenthub.admin_settings']['webhook_uuid'] = 'random-character-string-generated-from-webhook-form';
      $config['acquia_contenthub.admin_settings']['webhook_url'] = 'http://ashford' . $_ENV['AH_SITE_ENVIRONMENT'] . '.prod.acquia-sites.com/acquia-contenthub/webhook';
      break;
  }
}

/**
 * Trusted host configuration.
 *
 * Drupal core can use the Symfony trusted host mechanism to prevent HTTP Host
 * header spoofing.
 *
 * To enable the trusted host mechanism, you enable your allowable hosts
 * in $settings['trusted_host_patterns']. This should be an array of regular
 * expression patterns, without delimiters, representing the hosts you would
 * like to allow.
 *
 * For example:
 * @code
 * $settings['trusted_host_patterns'] = [
 *   '^www\.example\.com$',
 * ];
 * @endcode
 * will allow the site to only run from www.example.com.
 *
 * If you are running multisite, or if you are running your site from
 * different domain names (eg, you don't redirect http://www.example.com to
 * http://example.com), you should specify all of the host patterns that are
 * allowed by your site.
 *
 * For example:
 * @code
 * $settings['trusted_host_patterns'] = [
 *   '^example\.com$',
 *   '^.+\.example\.com$',
 *   '^example\.org$',
 *   '^.+\.example\.org$',
 * ];
 * @endcode
 * will allow the site to run off of all variants of example.com and
 * example.org, with all subdomains included.
 */
$settings['trusted_host_patterns'] = [
  //Prod
  '^uagc\.edu$',
  '^www\.uagc\.edu$',
  '^uagc2prod\.prod\.acquia-sites\.com$',
  // Stage.
  '^uagc2stg\.prod\.acquia-sites\.com$',
  // Dev.
  '^uagc2dev\.prod\.acquia-sites\.com$',
  // Local.
  '^local\.uagc2\.docksal$',
  '^uagc\.docksal\.site$',
  '^journalism.uagc\.docksal\.site$',
  '^uagc2\.docksal\.site$',
  '^journalism\.uagc2\.docksal$',
  '^globalcampusvoice\.com$',
  '^stg\.globalcampusvoice\.com$',
  '^dev\.globalcampusvoice\.com$',
];

$databases['default']['default'] = [
  'database' => 'journalism',
  'username' => 'user',
  'password' => 'user',
  'host' => 'db',
  'driver' => 'mysql',
  'prefix' => '',
  'collation' => 'utf8mb4_general_ci',
];

// Make sure Drush keeps working.
// Modified from function drush_verify_cli()
$cli = (php_sapi_name() == 'cli');

$protectedFlag = false;
$protectedUrls = [];

foreach ($protectedUrls as $url) {
  if (strpos($url, $_SERVER['REQUEST_URI']) !== false && $_SERVER['REQUEST_URI'] !== '/') {
    $protectedFlag = true;
  }
}

if ($_SERVER['HTTP_HOST'] === 'localhost' || (!$cli && (isset($_ENV['AH_NON_PRODUCTION']) && $_ENV['AH_NON_PRODUCTION']))) {
  $config['webform.webform.lead_flow_system']['handlers']['lead_flow_system']['settings']['url'] = "https://uagc2.prod.acquia-sites.com/static/leadhandler.php";
  $config['webform.webform.modal_request_information']['handlers']['lead_flow_system']['settings']['url'] = "https://uagc2.prod.acquia-sites.com/static/leadhandler.php";
  $config['webform.webform.event_lfs_form']['handlers']['event_lead_flow_system']['settings']['url'] = "https://uagc2.prod.acquia-sites.com/static/leadhandler.php";
}


if (!$cli && (isset($_ENV['AH_NON_PRODUCTION']) && $_ENV['AH_NON_PRODUCTION'])) {
  $username = 'ashford';
  $password = 'ashford';

  // Only authenticate paths that aren't excluded.
  if (preg_match("/^\/acquia-contenthub\/.*/", $_SERVER['REQUEST_URI']) === 0) {
    if (!(isset($_SERVER['PHP_AUTH_USER']) &&
      ($_SERVER['PHP_AUTH_USER'] == $username && $_SERVER['PHP_AUTH_PW'] == $password))) {
      header('WWW-Authenticate: Basic realm="This site is protected"');
      header('HTTP/1.0 401 Unauthorized');
      // Fallback message when the user presses cancel / escape
      echo 'Access denied';
      exit;
    }
  }
}

// 301 Redirect /index.php/<node> routes per ASHRET-191
if (substr($_SERVER['REQUEST_URI'], 0, 10) == '/index.php') {
  $uri = substr($_SERVER['REQUEST_URI'], 10);
  if (!$uri) {
    $uri = '/';
  }
  header("HTTP/1.1 301 Moved Permanently");
  header("LOCATION: $uri");
  exit;
}

/**
 * Install profile.
 */
$settings['install_profile'] = 'standard';

/**
 * On Acquia Cloud, this include file configures Drupal to use the correct
 * database in each site environment (Dev, Stage, or Prod). To use this
 * settings.php for development on your local workstation, set $db_url
 * (Drupal 5 or 6) or $databases (Drupal 7 or 8) as described in comments above.
 */
if (file_exists('/var/www/site-php')) {
  require '/var/www/site-php/uagc2/uagc2_journalism-settings.inc';
}

/**
 * Config directory.
 */
$settings['config_sync_directory'] = '../config/default';

// Enable site-related Config Split configuration.
$config['config_split.config_split.journalism']['status'] = TRUE;

if (isset($_SERVER['REQUEST_URI']) && (strpos($_SERVER['REQUEST_URI'], '?amp') !== false || strpos($_SERVER['REQUEST_URI'], '&amp') !== false)) {
  if (extension_loaded('newrelic')) { // Ensure PHP agent is available
    newrelic_disable_autorum();
  }
}

$settings['container_yamls'][] = DRUPAL_ROOT . '/sites/development.services.yml';

require DRUPAL_ROOT . "/../vendor/acquia/blt/settings/blt.settings.php";
/**
 * IMPORTANT.
 *
 * Do not include additional settings here. Instead, add them to settings
 * included by `blt.settings.php`. See BLT's documentation for more detail.
 *
 * @link https://docs.acquia.com/blt/
 */
