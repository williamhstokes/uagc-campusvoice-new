<?php

namespace Drupal\uagc_sitemaps\Plugin\simple_sitemap\SitemapType;

/**
 * Class VariantSitemapType.
 *
 * @package Drupal\uagc_sitemaps\Plugin\simple_sitemap\SitemapType
 *
 * @SitemapType(
 *
 *   id = "uagc_sitemaps_index",
 *   label = @Translation("Sitemap of Sitemaps"),
 *   description = @Translation("The sitemap of sitemaps type."),
 *   sitemapGenerator = "uagc_sitemap_generator",
 *   urlGenerators = {
 *     "uagc_sitemaps_index_url_generator"
 *   },
 * )
 */
class UagcSitemapType extends SitemapTypeBase {}
