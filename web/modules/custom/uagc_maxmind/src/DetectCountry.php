<?php

namespace Drupal\uagc_maxmind;

use Drupal\Core\Cache\Cache;
use GeoIp2\Database\Reader as GeoReader;
use Drupal\Core\Cache\CacheBackendInterface;
use Drupal\Core\Config\ConfigFactoryInterface;
use Symfony\Component\HttpFoundation\RequestStack;

/**
 * Service description.
 */
class DetectCountry {

    /**
   * The configuration factory.
   *
   * @var \Drupal\Core\Config\ConfigFactoryInterface
   */
  protected $configFactory;

  /**
   * The maxmind service.
   *
   * @var \Drupal\uagc_maxmind\UpdateFileDB
   */
  protected $updateMaxMindFile;

  /**
   * The request stack.
   *
   * @var \Symfony\Component\HttpFoundation\RequestStack
   */
  protected $requestStack;

  /**
   * The cache backend.
   *
   * @var \Drupal\Core\Cache\CacheBackendInterface
   */
  protected $cache;

  /**
   * Constructs a new BlockController instance.
   *
   * @param \Drupal\Core\Config\ConfigFactoryInterface $config_factory
   *   The factory for configuration objects.
   * @param \Symfony\Component\HttpFoundation\RequestStack $request_stack
   *   The request stack.
   * @param \Drupal\Core\Cache\CacheBackendInterface $cache
   *   The cache backend.
   * @param \Drupal\uagc_maxmind\UpdateFileDB $updateMaxMindFile
   *   The MaxMind update service.
   */
  public function __construct(
    ConfigFactoryInterface $config_factory,
    RequestStack $request_stack,
    CacheBackendInterface $cache,
    UpdateFileDB $updateMaxMindFile
  ) {
    $this->configFactory = $config_factory;
    $this->requestStack = $request_stack;
    $this->cache = $cache;
    $this->updateMaxMindFile = $updateMaxMindFile;
  }

  public function detectCountry() {
    $path = $this->updateMaxMindFile->getRealDirPath() . '/GeoLite2-City.mmdb';

    $data = [];
    if (!empty($path) && file_exists($path)) {
      $cityDbReader = new GeoReader($path);
      $clientIP = $this->requestStack->getCurrentRequest()->getClientIP();
      // US, Florida test IP.
      // $clientIP = '23.108.48.246';
      $cid = 'uagc_maxmind:' . $clientIP;
      if ($cached = $this->cache->get($cid)) {
        $data = $cached->data;
      }
      else {
        try {
          $record = $cityDbReader->city($clientIP);
          if ($record->country->isoCode == 'US') {
            $data = [
              'country' => 'US',
              'state' => $record->mostSpecificSubdivision->isoCode,
            ];
          }
          else if (isset($record->country->isoCode)) {
            $data = [
              'country' => $record->country->isoCode,
            ];
          }
        } catch (\Throwable $th) {
          $data = [];
        }
        $this->cache->set($cid, $data, Cache::PERMANENT, ['uagc_maxmind']);
      }
    }
    return $data;
  }

}
