<?php

namespace Drupal\uagc_maxmind;

use Drupal\Core\Cache\CacheTagsInvalidator;
use PharData;
use GuzzleHttp\ClientInterface;
use Drupal\Core\File\FileSystemInterface;
use Drupal\Core\Config\ConfigFactoryInterface;

/**
 * Service description.
 */
class UpdateFileDB {

  /**
   * The HTTP client.
   *
   * @var \GuzzleHttp\ClientInterface
   */
  protected $client;

  /**
   * The config factory.
   *
   * @var \Drupal\Core\Config\ConfigFactoryInterface
   */
  protected $configFactory;

  /**
   * The file handler.
   *
   * @var \Drupal\Core\File\FileSystemInterface
   */
  protected $fileSystem;

  /**
   * The cache invalidator.
   *
   * @var \Drupal\Core\Cache\CacheTagsInvalidator
   */
  protected $cacheTagsInvalidator;

  /**
   * Constructs an UpdateFileDB object.
   *
   * @param \GuzzleHttp\ClientInterface $client
   *   The HTTP client.
   * @param \Drupal\Core\Config\ConfigFactoryInterface $config_factory
   *   The config factory.
   * @param \Drupal\Core\File\FileSystemInterface $file_system
   *   The file handler.
   * @param \Drupal\Core\Cache\CacheTagsInvalidator $cacheTagsInvalidator
   *   The cache invalidator.
   */
  public function __construct(
    ClientInterface $client,
    ConfigFactoryInterface $config_factory,
    FileSystemInterface $file_system,
    CacheTagsInvalidator $cacheTagsInvalidator
  ) {
    $this->client = $client;
    $this->configFactory = $config_factory;
    $this->fileSystem = $file_system;
    $this->cacheTagsInvalidator = $cacheTagsInvalidator;
  }

  /**
   * Download and update file.
   */
  public function updateFile() {
    $key = $this->configFactory->getEditable('uagc_maxmind.settings')->get('geolite2_key');
    if (!empty($key)) {
      $externalFile = 'https://download.maxmind.com/app/geoip_download?edition_id=GeoLite2-City&license_key=' . $key . '&suffix=tar.gz';

      $absolutePath = $this->getRealDirPath();
      $downloadPath = $absolutePath . '/download/';
      $this->prepareDir();
      $dbPath = $downloadPath . '/GeoLite2-City.tar.gz';
      /** @var GuzzleHttp\Psr\Response $response */
      $response = $this->client->get($externalFile, ['sink' => $dbPath]);
      if ($response) {
        $p = new PharData($dbPath);
        $p->decompress();
        // unarchive from the tar
        $phar = new PharData($downloadPath . '/GeoLite2-City.tar');
        if ($phar->current()->isDir()) {
          $dirName = $phar->current()->getPathname();
          $dirName = basename($dirName);
        }
        $phar->extractTo($downloadPath);
        $dbFile = $downloadPath . '/' . $dirName . '/GeoLite2-City.mmdb';
        $dbCopyFile = $absolutePath . '/GeoLite2-City.mmdb';
        if (file_exists($dbFile)) {
          copy($dbFile, $dbCopyFile);
          $this->fileSystem->deleteRecursive($downloadPath);
          $this->cacheTagsInvalidator->invalidateTags(['uagc_maxmind']);
        }
      }
    }
  }

  /**
   * Create download dir.
   */
  public function prepareDir() {
    $absolutePath = $this->getRealDirPath();
    $downloadPath = $absolutePath . '/download/';
    $this->fileSystem->deleteRecursive($downloadPath);
    $this->fileSystem->prepareDirectory($downloadPath, FileSystemInterface::CREATE_DIRECTORY);
  }

  /**
   * Get real path of db folder.
   */
  public function getRealDirPath() {
    $dir = 'private://geolite2/';
    $this->fileSystem->prepareDirectory($dir, FileSystemInterface::CREATE_DIRECTORY);
    $absolutePath = $this->fileSystem->realpath($dir);
    return $absolutePath;
  }

}
