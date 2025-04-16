<?php

namespace Drupal\uagc_sitemaps\Plugin\simple_sitemap\SitemapType;

/**
 * Class VariantSitemapType.
 *
 * @package Drupal\uagc_sitemaps\Plugin\simple_sitemap\SitemapType
 *
 * @SitemapType(
 *
 *   id = "uagc_sitemaps_tuition_financial_aid_content",
 *   label = @Translation("Sitemap of Sitemaps"),
 *   description = @Translation("The sitemap of sitemaps type."),
 *   sitemapGenerator = "uagc_content_sitemap_generator",
 *   urlGenerators = {
 *     "uagc_sitemaps_tuition_financial_aid_content_url_generator"
 *   },
 * )
 */
class TuitionAidSitemapType extends SitemapTypeBase {



}
