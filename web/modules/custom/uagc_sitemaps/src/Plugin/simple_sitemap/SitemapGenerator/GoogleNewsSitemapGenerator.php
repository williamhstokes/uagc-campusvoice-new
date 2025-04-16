<?php

namespace Drupal\uagc_sitemaps\Plugin\simple_sitemap\SitemapGenerator;

use Drupal\simple_sitemap\Plugin\simple_sitemap\SitemapGenerator\SitemapGeneratorBase;

/**
 * Class Sitemap.
 *
 * @package Drupal\uagc_sitemaps\Plugin\simple_sitemap\SitemapGenerator
 *
 * @SitemapGenerator(
 *   id = "uagc_google_news_sitemap_generator",
 *   label = @Translation("Sitemap index"),
 *   description = @Translation("Generates a sitemap index of all sitemaps."),
 * )
 */
class GoogleNewsSitemapGenerator extends SitemapGeneratorBase {

  /**
   * Generates and returns a sitemap chunk.
   *
   * @param array $links
   *   All links with their multilingual versions and settings.
   *
   * @return string
   *   Sitemap chunk.
   */
  protected function getXml(array $links) {
    $this->writer->openMemory();
    $this->writer->setIndent(TRUE);
    $this->writer->startDocument('1.0', 'UTF-8');
    $this->writer->startElement('urlset');
    $this->writer->writeAttribute('xmlns', 'http://www.sitemaps.org/schemas/sitemap/0.9');
    $this->writer->writeAttribute('xmlns:news', 'http://www.google.com/schemas/sitemap-news/0.9');
    foreach ($links as $link) {
      $this->writer->startElement('url');
      $this->writer->writeElement('loc', $link['url']);
      $this->writer->startElement('news:news');
      $this->writer->startElement('news:publication');
      $this->writer->writeElement('news:name', 'University of Arizona Global Campus');
      $this->writer->writeElement('news:language', 'en');

      // news:publication.
      $this->writer->endElement();

      $this->writer->writeElement('news:publication_date', $link['lastmod']);
      $this->writer->writeElement('news:title', $link['title']);

      // news:news.
      $this->writer->endElement();

      // Url.
      $this->writer->endElement();
    }

    // Urlset.
    $this->writer->endElement();
    $this->writer->endDocument();

    return $this->writer->outputMemory();
  }

}
