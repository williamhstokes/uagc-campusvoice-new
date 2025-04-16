<?php

namespace Drupal\uagc_module\Controller;

use Drupal\Core\Controller\ControllerBase;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Symfony\Component\HttpFoundation\JsonResponse;

/**
 * Class Request Info Controller.
 */
class RequestInfoController extends ControllerBase {

  /**
   * Drupal\Core\Entity\EntityTypeManagerInterface definition.
   *
   * @var \Drupal\Core\Entity\EntityTypeManagerInterface
   */
  protected $entityTypeManager;

  protected $detectCountry;

  /**
   * {@inheritdoc}
   */
  public static function create(ContainerInterface $container) {
    $instance = parent::create($container);
    $instance->entityTypeManager = $container->get('entity_type.manager');
    $instance->detectCountry = $container->get('uagc_maxmind.detect_country');
    return $instance;
  }

  /**
   * Requestinfo.
   *
   * @return string
   *   Return Hello string.
   */
  public function requestInfo() {
    return [
      '#theme' => 'request_information',
      '#page_type' => 'request-information-page',
    ];
  }

  public function phoneLength() {
    $phoneLength = 10;
    $data = $this->detectCountry->detectCountry();
    if (isset($data['country'])) {
      $query = \Drupal::database()->select('phone_number_length', 'pnl');
      $query->addField('pnl', 'phone_number_length');
      $query->condition('country_code', $data['country']);
      $res = $query->execute()->fetchAll();
      if (!empty($res)) {
        $phoneLength = $res[0]->phone_number_length;
      }
    }
    return new JsonResponse(['phone_number_length' => $phoneLength]);
  }

}
