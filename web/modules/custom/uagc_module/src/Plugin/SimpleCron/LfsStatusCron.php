<?php

namespace Drupal\uagc_module\Plugin\SimpleCron;

use Drupal\Core\Cache\Cache;
use Drupal\simple_cron\Plugin\SimpleCronPluginBase;
use Drupal\webform\Entity\WebformSubmission;
use Drupal\Core\Database\Database;

/**
 *
 * @SimpleCron(
 *   id = "lfs_status_cron",
 *   label = @Translation("Lfs Status Change cron job", context = "Simple cron")
 * )
 */
class LfsStatusCron extends SimpleCronPluginBase
{

  /**
   * {@inheritdoc}
   */
  public function process(): void
  {
    $limit = 50;
    $query = Database::getConnection()->select('webform_submission_data', 's');
    $query->fields('s', ['sid']);

    // Get only Webform submissions from the LFS.
    $query->condition('webform_id', [UAGC_MODULE_FORM_NAME, UAGC_MODULE_MODAL_FORM_NAME, UAGC_MODULE_MODAL_FORM_INT_NAME], 'IN');

    // Get only those submissions with an lfs_status of unsubmitted.
    $query->condition('name', 'new_lfs_status');
    $query->condition('value', UAGC_MODULE_STATUS_UNSUBMITTED);

    // Get only the oldest N submissions (that have not yet been submitted).
    $query->orderBy('sid', 'ASC');
    $query->range(0, $limit);

    $submission_ids = $query->execute()->fetchCol();
    foreach ($submission_ids as $submission_id) {
      $submission = WebformSubmission::load($submission_id);
      $ret = $submission->save();
    }
    // ASHRET-201
    // Check status of fail counter. if > 3 send out alert and reset counter.
    _lfs_failed_alert();
  }
}
