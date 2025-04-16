<?php

namespace Drupal\uagc_module\Commands;

use Drupal\Core\Database\Connection;
use Drupal\Core\Entity\EntityTypeManagerInterface;
use Drupal\Core\Extension\ModuleHandlerInterface;
use Drupal\Core\File\FileSystem;
use Drupal\Core\Render\Renderer;
use Drush\Commands\DrushCommands;
use Symfony\Component\DependencyInjection\ContainerInterface;

class UagcModuleCommands extends DrushCommands {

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
   * @var \Symfony\Component\DependencyInjection\ContainerInterface
   */
  protected $container;

  /**
   * @var \Drupal\Core\Extension\ModuleHandlerInterface
   */
  protected $moduleHandler;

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
   * UagcModuleCommands constructor.
   *
   * @param \Drupal\Core\Entity\EntityTypeManagerInterface $entityTypeManager
   * @param \Symfony\Component\DependencyInjection\ContainerInterface $container
   * @param \Drupal\Core\Extension\ModuleHandlerInterface $moduleHandler
   * @param \Drupal\Core\Database\Connection $connection
   * @param \Drupal\Core\Render\Renderer $renderer
   */
  public function __construct(
    EntityTypeManagerInterface $entityTypeManager,
    ContainerInterface $container,
    ModuleHandlerInterface $moduleHandler,
    Connection $connection,
    Renderer $renderer,
    FileSystem $fileSystem
  ) {
    parent::__construct();
    $this->entityTypeManager = $entityTypeManager;
    $this->container = $container;
    $this->moduleHandler = $moduleHandler;
    $this->connection = $connection;
    $this->renderer = $renderer;
    $this->fileSystem = $fileSystem;
  }

  /**
   * Find the content within the nodes.
   *
   * @param string|null $search
   *   Argument with the search strings that need to be found.
   *
   * @return bool|void
   * @throws \Drupal\Component\Plugin\Exception\InvalidPluginDefinitionException
   * @throws \Drupal\Component\Plugin\Exception\PluginNotFoundException
   * @throws \Drupal\Core\Entity\EntityMalformedException
   * @command uagc-content-search
   * @aliases uagc:cs
   * @usage drush uagc-content-search 'string1','string2'
   *   Return the list of the pages with found strings.
   */
  public function uagc_content_search(string $search = NULL) {
    $dataExportService = $this->container->get('data_export');
    $generatedFiles = $dataExportService->search($search);
    if (empty($search)) {
      $this->output->writeln('The search string should not be empty.');
      return FALSE;
    }
    if ($generatedFiles) {
      $this->output->writeln('The following files were generated:');
      $folderPath = $this->fileSystem->realpath('public://');
      foreach ($generatedFiles as $file) {
        $this->output->writeln($folderPath . '/' .$file);
      }
    }
    else {
      $this->output->writeln('Nothing was found.');
      return TRUE;
    }
  }

  /**
   * Show the list of all states available for each degree.
   *
   * @return bool|void
   * @throws \Drupal\Component\Plugin\Exception\InvalidPluginDefinitionException
   * @throws \Drupal\Component\Plugin\Exception\PluginNotFoundException
   * @command uagc-degrees-states
   * @aliases uagc:ds
   * @usage drush uagc-degrees-states
   *   Return the CSV file with degrees as columns and states as rows.
   */
  public function uagc_degrees_states() {
    $degrees = [];
    $states = [];
    // Get all published degrees.
    $degreeNodes = $this->entityTypeManager->getStorage('node')->loadByProperties([
      'type' => 'degree',
      'status' => TRUE,
    ]);

    // Collect information about states in each degree.
    /** @var \Drupal\node\Entity\Node $degree */
    foreach ($degreeNodes as $degree) {
      $degreedata = _uagc_module_get_degree_values($degree);
      $statesList = $degreedata['states'];
      sort($statesList);
      $degrees[$degree->getTitle()] = $statesList;
      $states = array_merge($states, $statesList);
    }
    $states = array_unique($states);
    sort($states);
    ksort($degrees);

    // Generate CSV file.
    $fileName = 'programs_states_' . date('Y_m_d') . '.csv';

    $f = fopen('public://' . $fileName, 'w');

    $header = array_merge(['Program Name'], $states);
    fputcsv($f, $header);

    foreach ($degrees as $degree => $degreeStates) {
      $line = [$degree];
      foreach ($states as $s) {
        $line[] = in_array($s, $degreeStates) ? 'x' : NULL;
      }
      fputcsv($f, $line);
    }
    fclose($f);

    $folderPath = $this->fileSystem->realpath('public://');
    $this->output->writeln('The following file was generated:');
    $this->output->writeln($folderPath . '/' . $fileName);
  }

}
