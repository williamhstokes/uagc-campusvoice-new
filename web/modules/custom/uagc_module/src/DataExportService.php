<?php

namespace Drupal\uagc_module;

use Drupal\Core\Database\Connection;
use Drupal\Core\Entity\EntityTypeManagerInterface;
use Drupal\Core\File\FileSystem;
use Drupal\Core\Render\Renderer;
use Drupal\Core\Link;
use Drupal\Core\Url;
use Drupal\Core\Render\Markup;

/**
 * Provides data export feature.
 */
class DataExportService {

  /**
   * Length of the text surrounding the found string.
   */
  const EXCERPT_LENGTH = 200;

  /**
   * Number of the nodes loaded in one batch.
   */
  const CHUNK_SIZE = 100;

  /**
   * @var \Drupal\Core\Entity\EntityTypeManagerInterface
   */
  protected $entityTypeManager;

  /**
   * The database connection.
   *
   * @var \Drupal\Core\Database\Connection
   */
  protected $connection;

  /**
   * The renderer service.
   *
   * @var \Drupal\Core\Render\Renderer
   */
  protected $renderer;

  /**
   * The file system service.
   *
   * @var \Drupal\Core\File\FileSystem
   */
  protected $fileSystem;

  /**
   * DataExportService constructor.
   *
   * @param \Drupal\Core\Entity\EntityTypeManagerInterface $entityTypeManager
   * @param \Drupal\Core\Database\Connection $connection
   * @param \Drupal\Core\Render\Renderer $renderer
   * @param FileSystem $fileSystem
   */
  public function __construct(
    EntityTypeManagerInterface $entityTypeManager,
    Connection                 $connection,
    Renderer                   $renderer,
    FileSystem                 $fileSystem
  ) {
    $this->entityTypeManager = $entityTypeManager;
    $this->connection = $connection;
    $this->renderer = $renderer;
    $this->fileSystem = $fileSystem;
  }

  /**
   * Find the content within the nodes.
   *
   * @param string|null $search
   *   Argument with the search strings that need to be found.
   * @param array|null $parameters
   *   Additional search criteria.
   */
  public function search($search, array $parameters = []) {
    // Normalize new-line symbols.
    if (strpos($search, "\r") !== FALSE) {
      $search = trim(strtr(str_replace("\r\n", "\n", $search), "\r", "\n"));
    }
    $searchStrings = [];
    if (!empty($search)) {
      $searchStrings = explode("\n", $search);
    }

    // Prepare the array where the results will be stored.
    $results = [];
    foreach ($searchStrings as $string) {
      $results[$string] = [];
    }

    // Select all the nodes from the system.
    $nodeStorage = $this->entityTypeManager->getStorage('node');
    $nidsQuery = $nodeStorage->getQuery();

    if (!empty($parameters['publishing'])) {
      if (!empty($parameters['publishing']['published']) ||
        !empty($parameters['publishing']['unpublished'])) {

        if (empty($parameters['publishing']['unpublished'])) {
          $nidsQuery->condition('status', 1);
        }
        if (empty($parameters['publishing']['published'])) {
          $nidsQuery->condition('status', 0);
        }
      }
    }

    if (!empty($parameters['author'])) {
      $nidsQuery->condition('uid', $parameters['author']);
    }

    if (!empty($parameters['date_published'])) {
      $nidsQuery->condition('created', $parameters['date_published']);
    }

    if (!empty($parameters['updated'])) {
      $nidsQuery->condition('updated', $parameters['updated']);
    }

    if (!empty($parameters['types'])) {
      $nidsQuery->condition('type', $parameters['types'], 'IN');
    }

    $nids = $nidsQuery->accessCheck(FALSE)->execute();

    $batchJob = [
      'title' => t('Searching ...'),
      'finished' => ['Drupal\uagc_module\DataExportService', '_uagc_module_data_export_search_finished']
    ];
    $chunks = array_chunk($nids, self::CHUNK_SIZE);
    foreach ($chunks as $nidsBatch) {
      $batchJob['operations'][] = [['Drupal\uagc_module\DataExportService', '_uagc_module_data_export_search'], [$searchStrings, $nidsBatch]];
    }
    batch_set($batchJob);
  }

  /**
   * Batch operation handler.
   *
   * @param array $searchStrings
   *   Array of the search strings.
   * @param array $nidsBatch
   *   Node Ids to perform the operation
   * @param context
   *   $context is an array that will contain information about the
   *   status of the batch. The values in $context will retain their
   *   values as the batch progresses.
   */
  static function _uagc_module_data_export_search($searchStrings, $nidsBatch, &$context) {

    $message = 'Searching...';
    $results = [];

    $viewBuilder = \Drupal::entityTypeManager()->getViewBuilder('node');
    $nodeStorage = \Drupal::entityTypeManager()->getStorage('node');
    // Split the nodes by chunks in order to prevent the memory_limit error.
    $nodes = $nodeStorage->loadMultiple($nidsBatch);
    /** @var \Drupal\node\Entity\Node $node */
    foreach ($nodes as $node) {
      if (empty($searchStrings)) {
        $results['filtered_nodes'][] = [
          'nid' => $node->id(),
          'title' => $node->getTitle(),
          'url' => $node->toUrl()->toString(),
          'status' => $node->isPublished()
        ];
      }
      else {
        // Render the content of the node.
        $preRender = $viewBuilder->view($node);
        $html = \Drupal::service('renderer')->renderRoot($preRender);
        // Case-insensitive search within the content.
        foreach ($searchStrings as $string) {

          $offset = 0;

          // Find multiple occurrences on the page.
          do {
            $position = stripos($html, $string, $offset);
            if ($position !== FALSE) {
              $offset = $position + strlen($string);
              $results[$string][] = [
                'nid' => $node->id(),
                'title' => $node->getTitle(),
                'url' => $node->toUrl()->toString(),
                'status' => $node->isPublished(),
                'text' => substr(
                  $html,
                  $position - self::EXCERPT_LENGTH,
                  strlen($string) + self::EXCERPT_LENGTH * 2
                ),
              ];
            }

          } while ($position !== FALSE);
        }
      }
    }
    $context['message'] = $message;
    $context['results'][] = $results;
  }

  /**
   * Batch 'finished' callback
   * @param bool $success
   * @param array $results
   * @param array $operations
   */
  static function _uagc_module_data_export_search_finished($success, $results, $operations) {

    // The 'success' parameter means no fatal PHP errors were detected. All
    // other error management should be handled using 'results'.
    if ($success) {
      \Drupal::state()->delete('last-data-export-timestamp');
      $message = \Drupal::translation()->formatPlural(
        count($results),
        'One phrase processed.', '@count phrases processed.'
      );

      if (empty($results)) {
        \Drupal::messenger()->addMessage('Nothing was found.');
        return FALSE;
      }

      // Generate CSV files with the results per each search string.
      $header = ['NID', 'TITLE', 'URL', 'STATUS', 'TEXT'];
      $generatedFiles = [];

      foreach ($results as $resultChunk) {
        foreach ($resultChunk as $string => $data) {
          if (empty($data)) {
            continue;
          }
          $fileName = $string;
          if (!in_array($string, array_keys($generatedFiles))) {
            // Replaces all spaces with hyphens.
            $fileName = str_replace(' ', '-', $fileName);
            // Replace dots with the underscore.
            $fileName = str_replace('.', '_', $fileName);
            // Removes special chars.
            $fileName = preg_replace('/[^A-Za-z0-9\-\_]/', '', $fileName);
            // Replaces multiple hyphens with single one.
            $fileName = preg_replace('/-+/', '-', $fileName);
            $fileName .= '_' . time() . '.csv';

            $generatedFiles[$string] = $fileName;
          }
          else {
            $fileName = $generatedFiles[$string];
          }

          $f = fopen('public://' . $fileName, 'a');
          fputcsv($f, $header);

          foreach ($data as $row) {
            fputcsv($f, $row);
          }
          fclose($f);
        }

      }

      if ($generatedFiles) {
        \Drupal::messenger()->addMessage('The following files were generated:');
        $generatedFiles = array_map(function ($generatedUri) {
          $url = \Drupal::service('file_url_generator')->generateString('public://' . $generatedUri);
          $link = Link::fromTextAndUrl($generatedUri, Url::fromUserInput($url));
          return $link->toString();
        }, $generatedFiles);

        \Drupal::messenger()->addMessage(Markup::create(implode(',', $generatedFiles)));
      }
    }
    else {
      $message = t('Finished with an error.');
      \Drupal::messenger()->addStatus($message);
    }
  }
}
