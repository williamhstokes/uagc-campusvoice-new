<?php

namespace Drupal\uagc_module\Form;

use Drupal\Core\Datetime\DrupalDateTime;
use Drupal\Core\Entity\EntityTypeManagerInterface;
use Drupal\Core\Form\FormBase;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\State\StateInterface;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Drupal\uagc_module\DataExportService;

/**
 * DataExportForm
 */
class UagcDataExportForm extends FormBase {

  /**
   * Data Export Service.
   *
   * @var \Drupal\uagc_module\DataExportService
   */
  protected $dataExport;

  /**
   * Entity Type Manager.
   *
   * @var \Drupal\Core\Entity\EntityTypeManagerInterface
   */
  protected $entityTypeManager;

  /**
   * State Service.
   *
   * @var \Drupal\Core\State\StateInterface
   */
  protected $state;

  /**
   * Class constructor.
   *
   * @param DataExportService $dataExport
   *   Resource service.
   */
  public function __construct(
    DataExportService $dataExport,
    EntityTypeManagerInterface $entityTypeManager,
    StateInterface $state
  ) {
    $this->dataExport = $dataExport;
    $this->entityTypeManager = $entityTypeManager;
    $this->state = $state;
  }

  /**
   * {@inheritdoc}
   */
  public static function create(ContainerInterface $container) {
    return new static(
      $container->get('uagc_module.data_export'),
      $container->get('entity_type.manager'),
      $container->get('state')
    );
  }

  /**
   * {@inheritdoc}
   */
  public function getFormId() {
    return 'uagc_data_export';
  }

  /**
   * {@inheritdoc}
   */
  public function buildForm(array $form, FormStateInterface $form_state) {
    if ((time() - $this->state->get('last-data-export-timestamp')) < 5 * 60 ) {
      $this->messenger()->addMessage('The service is busy. Another user is exporting the data at the moment.');
      return [];
    }
    $types = $this->entityTypeManager
      ->getStorage('node_type')
      ->loadMultiple();
    $typeOptions = [];
    foreach ($types as $nodeType) {
      $typeOptions[$nodeType->id()] = $nodeType->label();
    }

    $form['search'] = [
      '#type' => 'textarea',
      '#title' => $this->t('Search Phrase'),
      '#default_value' => '',
      '#description' => 'Search by multiple phrases. Each search phrase needs to be added from the new line.',
      '#attributes' => [
        'placeholder' => $this->t('Search Phrase'),
      ],
    ];

    $form['filters'] = [
      '#type' => 'details',
      '#title' => $this->t('Filters'),
    ];


    $form['filters']['content_types_filter'] = [
      '#type' => 'details',
      '#title' => $this->t('Content Types'),
    ];

    $form['filters']['content_types_filter']['types'] = [
      '#type' => 'checkboxes',
      '#options' => $typeOptions,
      '#title' => $this->t('Content Type')
    ];
    $form['filters']['publishing'] = [
      '#type' => 'checkboxes',
      '#options' => [
        'published' => $this->t('Published'),
        'unpublished' => $this->t('Unpublished')
      ],
      '#title' => $this->t('Publishing Option'),
    ];
    $form['filters']['author_username'] = [
      '#type' => 'entity_autocomplete',
      '#target_type' => 'user',
      '#title' => $this->t('Author username'),
      '#default_value' => ''
    ];
    $form['filters']['date_published'] = [
      '#type' => 'date',
      '#title' => $this->t('Date Published'),
      '#default_value' => ''
    ];
    $form['filters']['date_updated'] = [
      '#type' => 'date',
      '#title' => $this->t('Date Updated'),
      '#default_value' => ''
    ];
    $form['submit'] = [
      '#type' => 'submit',
      '#value' => $this->t('Search'),
    ];
    return $form;
  }

  /**
   * {@inheritdoc}
   */
  public function submitForm(array &$form, FormStateInterface $form_state) {
    $values = $form_state->getValues();
    $searchPhrase = $values['search'];
    if (!empty($values['date_published'])) {
      $datePublished = DrupalDateTime::createFromFormat('Y-m-d',  $values['date_published']);
      $values['date_published'] = $datePublished->getTimestamp();
    }
    if (!empty($values['date_updated'])) {
      $dateUpdated = DrupalDateTime::createFromFormat('Y-m-d',  $values['date_updated']);
      $values['date_updated'] = $dateUpdated->getTimestamp();
    }
    if (!empty($values['author_username'])) {
      $values['author'] = $values['author_username'];
    }
    if (!empty($values['types'])) {
      $values['types'] = array_filter($values['types'], function($type) {
        return !empty($type);
      });
    }
    $this->state->set('last-data-export-timestamp', time());
    $this->dataExport->search($searchPhrase, $values);
  }

}
