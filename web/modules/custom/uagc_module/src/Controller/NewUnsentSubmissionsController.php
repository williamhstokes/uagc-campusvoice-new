<?php

namespace Drupal\uagc_module\Controller;

use Drupal\Core\Controller\ControllerBase;
use Drupal\Core\Database\Connection;
use Drupal\Core\Link;
use Drupal\Core\Url;
use Symfony\Component\DependencyInjection\ContainerInterface;

/**
 * Controller for checking list of unsent webform submissions to LFS.
 */
class NewUnsentSubmissionsController extends ControllerBase {

  /**
   * Database service.
   *
   * @var \Drupal\Core\Database\Connection
   */
  protected $database;

  /**
   * Controller constructor.
   *
   * @param \Drupal\Core\Database\Connection $database
   *   Database service.
   */
  public function __construct(Connection $database) {
    $this->database = $database;
  }

  /**
   * Create method.
   *
   * @param \Symfony\Component\DependencyInjection\ContainerInterface $container
   *   Container.
   *
   * @return \Drupal\Core\Controller\ControllerBase
   *   ControllerBase.
   */
  public static function create(ContainerInterface $container) {
    return new static(
      $container->get('database')
    );
  }

  /**
   * Return page with the list of unsent to LFS submissions.
   */
  public function listPage() {
    $data = $this->database
      ->select('webform_submission_data', 'w')
      ->fields('w')
      ->condition(
        'webform_id',
        [UAGC_MODULE_FORM_NAME, UAGC_MODULE_MODAL_FORM_NAME, UAGC_MODULE_MODAL_FORM_INT_NAME],
        'IN'
      )
      ->condition('name', 'new_lfs_status')
      ->condition('value', UAGC_MODULE_STATUS_UNSUBMITTED)
      ->execute()
      ->fetchAll();

    $rows = [];
    foreach ($data as $key => $item) {
      $rows[] = [
        '#' => $key + 1,
        'link' => Link::createFromRoute('Open details', 'entity.webform_submission.canonical', [
          'webform' => $item->webform_id,
          'webform_submission' => $item->sid,
        ]),
        'actions' => Link::createFromRoute('Run cron manually', 'entity.simple_cron_job.run', [
          'simple_cron_job' => 'lfs_status_cron',
        ]),
      ];
    }

    $cronJobsUrl = Url::fromRoute('entity.simple_cron_job.collection')->toString();
    $cronJobUrl = Url::fromRoute('entity.simple_cron_job.run', ['simple_cron_job' => 'lfs_status_cron'])->toString();
    return [
      '#type' => 'table',
      '#caption' => $this->t('
        The submissions are processed by cron job <a href="' . $cronJobsUrl . '">"The UAGC module cron"</a> automatically.<br/>
        Cron processes 50 submissions per one execution.<br/>
        You may run cron multiple times by clicking this link: <a href="' . $cronJobUrl . '" target="_blank">' . $cronJobUrl . '</a>.
      '),
      '#header' => ['#', 'link', 'actions'],
      '#empty' => $this->t('There are no unsent submissions.'),
      '#rows' => $rows,
    ];
  }

}
