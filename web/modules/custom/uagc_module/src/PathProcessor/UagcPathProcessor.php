<?php
namespace Drupal\uagc_module\PathProcessor;

use Drupal\Core\PathProcessor\InboundPathProcessorInterface;
use Symfony\Component\HttpFoundation\Request;

class UagcPathProcessor implements InboundPathProcessorInterface {

  public function processInbound($path, Request $request) {
    if (strpos($path, '/category/') === 0) {
      return "/";
    }
    if (strpos($path, '/blog/category/') === 0) {
      return "/blog";
    }
    if (strpos($path, '/knowledgehub/category/') === 0) {
      return "/knowledgehub";
    }
    if (strpos($path, '/category/') !== FALSE) {
      $position = strpos($path, '/category');
      return substr($path, 0, $position);
    }

    return $path;
  }

}
