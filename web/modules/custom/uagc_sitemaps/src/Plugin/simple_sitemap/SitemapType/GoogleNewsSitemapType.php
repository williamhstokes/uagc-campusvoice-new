<?php

namespace Drupal\uagc_sitemaps\Plugin\simple_sitemap\VariantSitemapType;

/**
 * Class VariantSitemapType.
 *
 * @package Drupal\uagc_sitemaps\Plugin\simple_sitemap\SitemapType
 *
 * @SitemapType(
 *   id = "uagc_sitemaps_google_news",
 *   label = @Translation("Sitemap of Sitemaps"),
 *   description = @Translation("The sitemap of sitemaps type."),
 *   sitemapGenerator = "uagc_google_news_sitemap_generator",
 *   urlGenerators = {
 *     "uagc_sitemaps_google_news_url_generator"
 *   },
 * )
 */
class GoogleNewsSitemapType extends SitemapTypeBase {
}
