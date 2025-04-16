<?php

namespace Drupal\uagc_migrate_prnewswire\Plugin\migrate\process;

use Drupal\migrate\MigrateException;
use Drupal\migrate\MigrateExecutableInterface;
use Drupal\migrate\ProcessPluginBase;
use Drupal\migrate\Row;

/**
 * Process PRNewsWire date
 *
 * The field_pr_publish_date field requires date in YYYY-MM-DDTHH:MM:SS format
 *
 * @MigrateProcessPlugin(
 *   id = "prnewswire_date"
 * )
 */
class PrnewswireDate extends ProcessPluginBase {

  /**
   * {@inheritdoc}
   *
   * Concatenates the strings in the current value.
   */
  public function transform($value, MigrateExecutableInterface $migrate_executable, Row $row, $destination_property) {
    $date = strtotime($value);
    return date('Y-m-d\TH:i:s', $date);
  }

}
