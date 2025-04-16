<?php

namespace Drupal\uagc_maxmind\Controller;

use Drupal\Core\Cache\Cache;
use Drupal\uagc_maxmind\UpdateFileDB;
use Drupal\uagc_maxmind\DetectCountry;
use GeoIp2\Database\Reader as GeoReader;
use Drupal\Core\Controller\ControllerBase;
use Drupal\Core\Cache\CacheBackendInterface;
use Drupal\Core\Config\ConfigFactoryInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Component\DependencyInjection\ContainerInterface;

/**
 * Returns responses for uagc_maxmind routes.
 */
class UagcMaxmindController extends ControllerBase {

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
   * The detect country service.
   *
   * @var \Drupal\Core\Cache\CacheBackendInterface
   */
  protected $detectCountry;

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
   * @param \Drupal\uagc_maxmind\DetectCountry $detectCountry
   *   The Detect country service.
   */
  public function __construct(
    ConfigFactoryInterface $config_factory,
    RequestStack $request_stack,
    CacheBackendInterface $cache,
    UpdateFileDB $updateMaxMindFile,
    DetectCountry $detectCountry
  ) {
    $this->configFactory = $config_factory;
    $this->requestStack = $request_stack;
    $this->cache = $cache;
    $this->updateMaxMindFile = $updateMaxMindFile;
    $this->detectCountry = $detectCountry;
  }

  /**
   * {@inheritdoc}
   */
  public static function create(ContainerInterface $container) {
    return new static(
      $container->get('config.factory'),
      $container->get('request_stack'),
      $container->get('cache.default'),
      $container->get('uagc_maxmind.update_db'),
      $container->get('uagc_maxmind.detect_country')
    );
  }

  /**
   * Builds the response.
   */
  public function build() {
    $data = $this->detectCountry->detectCountry();
    return new JsonResponse($data);
  }

}
