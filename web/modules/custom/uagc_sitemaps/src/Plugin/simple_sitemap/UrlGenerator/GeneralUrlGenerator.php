<?php

namespace Drupal\uagc_sitemaps\Plugin\simple_sitemap\UrlGenerator;

use Drupal\Core\Entity\ContentEntityInterface;
use Drupal\paragraphs\Entity\Paragraph;
use Drupal\simple_sitemap\Plugin\simple_sitemap\UrlGenerator\UrlGeneratorManager;
use Drupal\Core\Url;
use Drupal\Core\Path\PathValidator;
use Drupal\Core\Entity\EntityTypeManagerInterface;
use Drupal\Core\Language\LanguageManagerInterface;
use Drupal\file\Entity\File;
use Drupal\simple_sitemap\Logger;
use Drupal\simple_sitemap\EntityHelper;
use Drupal\simple_sitemap\Simplesitemap;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Drupal\simple_sitemap\Plugin\simple_sitemap\UrlGenerator\EntityUrlGeneratorBase;

/**
 * Class VariantUrlGenerator.
 *
 * @package Drupal\uagc_sitemaps\Plugin\simple_sitemap\UrlGenerator
 *
 * @UrlGenerator(
 *   id = "uagc_sitemaps_generic_url_generator",
 *   label = @Translation("Index URL generator"),
 *   description = @Translation("Generates URLs for variants."),
 * )
 */
class GeneralUrlGenerator extends EntityUrlGeneratorBase {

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
   *
   */
  public static function create(
    ContainerInterface $container,
    array $configuration,
    $plugin_id,
    $plugin_definition) {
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
   * @inheritdoc
   */
  public function getDataSets() {
    $data_sets = [];
    $url_object = Url::fromUserInput('/')->setAbsolute();
    $entity = $this->entityHelper->getEntityFromUrlObject($url_object);
    if ($entity) {
      $data_sets[] = [
        'entity_type' => $entity->getEntityTypeId(),
        'id' => $entity->id(),
        'path' => $url_object,
      ];
    }
    $sitemap_entity_types = $this->entityHelper->getSupportedEntityTypes();
    foreach ($this->generator->setVariants($this->sitemapVariant)->getBundleSettings() as $entity_type_name => $bundles) {
      if (isset($sitemap_entity_types[$entity_type_name])) {

        // Skip this entity type if another plugin is written to override its generation.
        foreach ($this->urlGeneratorManager->getDefinitions() as $plugin) {
          if (isset($plugin['settings']['overrides_entity_type'])
            && $plugin['settings']['overrides_entity_type'] === $entity_type_name) {
            continue 2;
          }
        }

        $entityTypeStorage = $this->entityTypeManager->getStorage($entity_type_name);
        $keys = $sitemap_entity_types[$entity_type_name]->getKeys();

        foreach ($bundles as $bundle_name => $bundle_settings) {
          if (!empty($bundle_settings['index'])) {
            $query = $entityTypeStorage->getQuery();

            if (empty($keys['id'])) {
              $query->sort($keys['id'], 'ASC');
            }
            if (!empty($keys['bundle'])) {
              $query->condition($keys['bundle'], $bundle_name);
            }
            if (!empty($keys['status'])) {
              $query->condition($keys['status'], 1);
            }

            // Shift access check to EntityUrlGeneratorBase for language
            // specific access.
            // See https://www.drupal.org/project/simple_sitemap/issues/3102450.
            $query->accessCheck(FALSE);

            foreach ($query->execute() as $entity_id) {
              $data_sets[] = [
                'entity_type' => $entity_type_name,
                'id' => $entity_id,
              ];
            }
          }
        }
      }
    }

    return $data_sets;
  }

  /**
   * @inheritdoc
   */
  protected function processDataSet($data_set) {
    $this->count++;

    if ($this->count > 50) {
      gc_collect_cycles();
    }

    if (empty($entity = $this->entityTypeManager->getStorage($data_set['entity_type'])->load($data_set['id']))) {
      return FALSE;
    }

    $entity_settings = $this->generator
      ->setVariants($this->sitemapVariant)
      ->getEntityInstanceSettings($entity->getEntityTypeId(), $entity->id());

    if (empty($entity_settings['index'])) {
      return FALSE;
    }

    $url_object = $entity->toUrl()->setAbsolute(FALSE);
    $relUrl = $url_object->toString();

    if (!isset($data_set['path']) && (strpos($relUrl, '/about') === 0 || strpos($relUrl, '/student-experience') === 0 || strpos($relUrl, '/blog') === 0 || strpos($relUrl, '/online-degrees') === 0 || strpos($relUrl, '/admissions') === 0 || strpos($relUrl, '/tuition-financial-aid') === 0 || strpos($relUrl, '/partnerships') === 0 || strpos($relUrl, '/node') === 0)) {
      return FALSE;
    }

    $url_object = $entity->toUrl()->setAbsolute();

    // Do not include external paths.
    if (!$url_object->isRouted()) {
      return FALSE;
    }

    return [
      'url' => $data_set['path'] ?? $url_object,
      'lastmod' => method_exists($entity, 'getChangedTime')
      ? date('c', $entity->getChangedTime())
      : NULL,
      'priority' => $entity_settings['priority'] ?? NULL,
      'changefreq' => !empty($entity_settings['changefreq']) ? $entity_settings['changefreq'] : NULL,
      'images' => !empty($entity_settings['include_images'])
      ? $this->getEntityImageData($entity)
      : [],

      // Additional info useful in hooks.
      'meta' => [
        'path' => $url_object->getInternalPath(),
        'entity_info' => [
          'entity_type' => $entity->getEntityTypeId(),
          'id' => $entity->id(),
        ],
      ],
    ];
  }

  /**
   * @param \Drupal\Core\Entity\ContentEntityInterface $entity
   *
   * @return array
   */
  protected function getEntityImageData(ContentEntityInterface $entity) {
    $image_data = [];
    self::recursiveImageFieldSearch($entity, $image_data);
    return $image_data;
  }

  /**
   *
   */
  public function recursiveImageFieldSearch($entity, &$imageList) {
    $this->count++;

    if ($this->count > 50) {
      gc_collect_cycles();
    }

    $definitions = \Drupal::service('entity_field.manager')->getFieldDefinitions($entity->getEntityType()->id(), $entity->bundle());
    foreach ($definitions as $field) {

      // Paragraphs!
      if ($field->getType() === 'entity_reference_revisions') {
        $paragraphs = $entity->get($field->getName())->getValue();

        foreach ($paragraphs as $p) {
          $e = Paragraph::load($p['target_id']);
          self::recursiveImageFieldSearch($e, $imageList);
          $fields = \Drupal::service('entity_field.manager')->getFieldDefinitions($e->getEntityType()->id(), $e->bundle());
        }
      }
      elseif ($field->getType() === 'image') {
        foreach ($entity->get($field->getName())->getValue() as $value) {
          if (!empty($file = File::load($value['target_id']))) {
            $imageList[] = [
              'path' => \Drupal::service('file_url_generator')->generateAbsoluteString($file->getFileUri()),
              'alt' => $value['alt'],
              'title' => $value['title'],
            ];
          }
        }
      }
    }
  }

}
