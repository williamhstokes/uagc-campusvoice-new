<?php

namespace Drupal\uagc_maxmind\Plugin\SimpleCron;

use Drupal\simple_cron\Plugin\SimpleCronPluginBase;

/**
 * MaxMind Update cron job implementation.
 *
 * @SimpleCron(
 *   id = "maxmind_db_update",
 *   label = @Translation("MaxMind Update cron job", context = "Simple cron")
 * )
 */
class MaxMindUpdateCron extends SimpleCronPluginBase {

  /**
   * {@inheritdoc}
   */
  public function process(): void {
    $key = \Drupal::config('uagc_maxmind.settings')->get('geolite2_key');

    if (!empty($key)) {
      /** @var \Drupal\uagc_maxmind\UpdateFileDB $maxmind */
      $maxmind = \Drupal::service('uagc_maxmind.update_db');
      $maxmind->updateFile();
    }
  }

}
