<?php

namespace Drupal\uagc_module\TwigExtension;

use Drupal\image\Entity\ImageStyle;
use Twig\Extension\AbstractExtension;
use Twig\TwigFilter;

/**
 * Class Base64 Filter.
 */
class Base64Filter extends AbstractExtension {
  /**
   * Declare your custom twig filter here
   *
   * @return array|TwigFilter[]
   */
  public function getFilters() {
    return [
      new TwigFilter('base64filter', [$this, 'base64Filter']),
    ];
  }

  public static function base64Filter($image_uri, $style) {
    $realFile = \Drupal::service('file_system')->realpath($image_uri);
    $style = ImageStyle::load($style);
    $uri = $style->buildUri($image_uri);
    $style->createDerivative($image_uri, $uri);
    if ($realFile) {
      $realFile = \Drupal::service('file_system')->realpath($uri);
      if ($realFile) {
        $type = mime_content_type($realFile);
        $base64 = base64_encode(file_get_contents($realFile));
        $str = 'data:' . $type . ';base64, ' . $base64;
        return $str;
      }
      return \Drupal::service('file_url_generator')->generateAbsoluteString($uri);
    }
    return '';
  }

  /**
   * {@inheritdoc}
   * @return string
   */
  public function getName()
  {
    return 'base64filter.twig_extension';
  }
}
