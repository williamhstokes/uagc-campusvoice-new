<?php

namespace Drupal\uagc_module\TwigExtension;

use Twig\Extension\AbstractExtension;
use Twig\TwigFilter;

class StripSvgIds extends AbstractExtension {

  /**
   * Generates a list of all Twig filters that this extension defines.
   */
  public function getFilters() {
    return [
      new TwigFilter('stripsvgids', array($this, 'stripSvgIds')),
    ];
  }

  /**
   * Gets a unique identifier for this Twig extension.
   */
  public function getName() {
    return 'ashford.twig_extension';
  }

  /**
   * Strips out any id fields from the svg contents.
   */
  public static function stripSvgIds($string) {
    return preg_replace('/id="([^"]|\\")/', '', $string);
  }

}
