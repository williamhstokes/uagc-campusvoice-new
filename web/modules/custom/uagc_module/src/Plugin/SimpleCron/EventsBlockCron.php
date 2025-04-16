<?php

namespace Drupal\uagc_module\Plugin\SimpleCron;

use Drupal\Core\Cache\Cache;
use Drupal\simple_cron\Plugin\SimpleCronPluginBase;

/**
 * Events Block reset cache cron job implementation.
 *
 * @SimpleCron(
 *   id = "events_block_cron",
 *   label = @Translation("Events Block reset cache cron job", context = "Simple cron")
 * )
 */
class EventsBlockCron extends SimpleCronPluginBase {

  /**
   * {@inheritdoc}
   */
  public function process(): void {
    Cache::invalidateTags(['uagc_module:events:block']);
  }

}
