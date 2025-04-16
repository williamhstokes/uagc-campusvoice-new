<?php

namespace Drupal\uagc_sitemaps\Plugin\simple_sitemap\VariantSitemapType;

/**
 * Class VariantSitemapType.
 *
 * @package Drupal\uagc_sitemaps\Plugin\simple_sitemap\SitemapType
 *
 * @SitemapType(
 *   id = "uagc_sitemaps_sitemap_of_sitemaps",
 *   label = @Translation("Sitemap of Sitemaps"),
 *   description = @Translation("The sitemap of sitemaps type."),
 *   sitemapGenerator = "uagc_sitemap_generator",
 *   urlGenerators = {
 *     "uagc_sitemaps_variant_url_generator"
 *   },
 * )
 */
class VariantSitemapType extends SitemapTypeBase {
}
