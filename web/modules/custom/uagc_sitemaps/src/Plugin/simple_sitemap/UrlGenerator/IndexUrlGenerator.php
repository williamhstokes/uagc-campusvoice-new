<?php

namespace Drupal\uagc_sitemaps\Plugin\simple_sitemap\UrlGenerator;

use Drupal\simple_sitemap\Logger;
use Drupal\Core\Path\PathValidator;
use Drupal\simple_sitemap\EntityHelper;
use Drupal\simple_sitemap\Simplesitemap;
use Drupal\Core\Entity\EntityTypeManagerInterface;
use Drupal\Core\Language\LanguageManagerInterface;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Drupal\simple_sitemap\Plugin\simple_sitemap\UrlGenerator\UrlGeneratorManager;
use Drupal\simple_sitemap\Plugin\simple_sitemap\UrlGenerator\EntityUrlGeneratorBase;

/**
 * Class VariantUrlGenerator.
 *
 * @package Drupal\uagc_sitemaps\Plugin\simple_sitemap\UrlGenerator
 *
 * @UrlGenerator(
 *   id = "uagc_sitemaps_index_url_generator",
 *   label = @Translation("Index URL generator"),
 *   description = @Translation("Generates URLs for variants."),
 * )
 */
class IndexUrlGenerator extends EntityUrlGeneratorBase {

  protected $count;


  protected $pathValidator;
  protected $urlGeneratorManager;

  /**
   * {@inheritdoc}
   */
  public function __construct(
    array $configuration,
    $plugin_id,
    $plugin_definition,
    Simplesitemap $generator,
    Logger $logger,
    LanguageManagerInterface $language_manager,
    EntityTypeManagerInterface $entity_type_manager,
    EntityHelper $entityHelper,
    PathValidator $path_validator,
    UrlGeneratorManager $url_generator_manager
  ) {
    parent::__construct(
      $configuration,
      $plugin_id,
      $plugin_definition,
      $generator,
      $logger,
      $language_manager,
      $entity_type_manager,
      $entityHelper
    );
    $this->pathValidator = $path_validator;
    $this->urlGeneratorManager = $url_generator_manager;
    $this->count = 0;
  }

  /**
   * {@inheritdoc}
   */
  public static function create(
    ContainerInterface $container,
    array $configuration,
    $plugin_id,
    $plugin_definition
  ) {
    return new static(
      $configuration,
      $plugin_id,
      $plugin_definition,
      $container->get('simple_sitemap.generator'),
      $container->get('simple_sitemap.logger'),
      $container->get('language_manager'),
      $container->get('entity_type.manager'),
      $container->get('simple_sitemap.entity_helper'),
      $container->get('path.validator'),
      $container->get('plugin.manager.simple_sitemap.url_generator')
    );
  }

  /**
   * {@inheritdoc}
   */
  public function getDataSets() {
    $data_sets = [];

    $variants = $this->generator->getSitemapManager()->getSitemapVariants();

    foreach ($variants as $key => &$variant) {
      if ($key === 'default') {
        continue;
      }

      $data_sets[] = [
        'entity_type' => 'sitemap',
        'id' => $key,
        'path' => '/' . $key . '/sitemap.xml',
      ];
    }

    return $data_sets;
  }

  /**
   * {@inheritdoc}
   */
  protected function processDataSet($data_set) {

    $this->count++;

    if ($this->count > 50) {
      gc_collect_cycles();
    }

    // Handle the sitemap indexing.
    if ($data_set['entity_type'] === 'sitemap') {

      $host = \Drupal::request()->getSchemeAndHttpHost();

      return [
        'url' => $host . $data_set['path'],
        'lastmod' => NULL,
        'priority' => NULL,
        'changefreq' => 'daily',
        'images' => [],
        'meta' => [
          'path' => $host . $data_set['path'],
          'entity_info' => [
            'entity_type' => 'sitemap',
            'id' => $data_set['id'],
          ],
        ],
      ];
    }

    return FALSE;
  }

}
