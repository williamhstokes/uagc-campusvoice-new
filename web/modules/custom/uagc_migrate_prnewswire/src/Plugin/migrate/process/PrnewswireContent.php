<?php

namespace Drupal\uagc_migrate_prnewswire\Plugin\migrate\process;

use Drupal\migrate\MigrateException;
use Drupal\migrate\MigrateExecutableInterface;
use Drupal\migrate\ProcessPluginBase;
use Drupal\migrate\Row;

/**
 * Process PRNewsWire body content
 *
 * Body content has html in it
 *
 * @MigrateProcessPlugin(
 *   id = "prnewswire_content"
 * )
 */
class PrnewswireContent extends ProcessPluginBase {

  /**
   * {@inheritdoc}
   *
   * Concatenates the strings in the current value.
   */
  public function transform($value, MigrateExecutableInterface $migrate_executable, Row $row, $destination_property) {
    return $value;
  }

}
