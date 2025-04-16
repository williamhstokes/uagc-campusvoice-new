<?php

namespace Drupal\uagc_module\Plugin\WebformHandler;

use Drupal\Core\Config\ConfigFactoryInterface;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\Render\Element;
use Drupal\Core\Routing\TrustedRedirectResponse;
use Drupal\Core\Url;
use Drupal\webform\Plugin\WebformHandlerBase;
use Drupal\webform\Plugin\WebformHandlerMessageInterface;
use Drupal\webform\WebformSubmissionInterface;
use Drupal\Core\Entity\EntityTypeManagerInterface;
use Drupal\Core\Logger\LoggerChannelFactoryInterface;
use Drupal\webform\WebformSubmissionConditionsValidatorInterface;
use Drupal\webform\WebformMessageManagerInterface;
use Symfony\Component\DependencyInjection\ContainerInterface;

/**
 * Forwards a Webform submission from the short LFS form to the full LFS form.
 *
 * @WebformHandler(
 *   id = "lfs_short",
 *   label = @Translation("Lead Flow System (Short)"),
 *   category = @Translation("Ashford University"),
 *   description = @Translation("Forwards form submissions to the full LFS form"),
 *   cardinality = \Drupal\webform\Plugin\WebformHandlerInterface::CARDINALITY_UNLIMITED,
 *   results = \Drupal\webform\Plugin\WebformHandlerInterface::RESULTS_PROCESSED,
 *   submission = \Drupal\webform\Plugin\WebformHandlerInterface::SUBMISSION_OPTIONAL,
 * )
 */
class LFSShortWebformFormHandler extends WebformHandlerBase implements WebformHandlerMessageInterface {

  /**
   * The configuration object factory.
   *
   * @var \Drupal\Core\Config\ConfigFactoryInterface
   */
  protected $configFactory;

  /**
   * The Webform message manager.
   *
   * @var \Drupal\webform\WebformMessageManager
   */
  protected $messageManager;

  /**
   * {@inheritdoc}
   */
   public function __construct(array $configuration, $plugin_id, $plugin_definition, LoggerChannelFactoryInterface $logger_factory, ConfigFactoryInterface $config_factory, EntityTypeManagerInterface $entity_type_manager, WebformSubmissionConditionsValidatorInterface $conditions_validator, WebformMessageManagerInterface $message_manager) {
     parent::__construct($configuration, $plugin_id, $plugin_definition, $logger_factory, $config_factory, $entity_type_manager, $conditions_validator, $message_manager);
    $this->configFactory = $config_factory;
    $this->messageManager = $message_manager;
  }

  /**
   * {@inheritdoc}
   */
  public static function create(ContainerInterface $container, array $configuration, $plugin_id, $plugin_definition) {
    return new static(
      $configuration,
      $plugin_id,
      $plugin_definition,
      $container->get('logger.factory'),
      $container->get('config.factory'),
      $container->get('entity_type.manager'),
      $container->get('webform_submission.conditions_validator'),
      $container->get('webform.message_manager')
    );
  }

  /**
   * Prepopulate element data.
   *
   * @param array $data
   *   An array of default.
   */
  protected function prepopulateData(array &$data) {
    $settings = $this->getWebform()->getSettings();
    if (!empty($settings['form_prepopulate'])) {
      $data += \Drupal::request()->query->all();
    }
  }

  /**
   * Populate form elements.
   *
   * @param array $elements
   *   An render array representing elements.
   * @param array $values
   *   An array of values used to populate the elements.
   */
  protected function populateHiddenElements(array &$elements, array $values) {
    foreach ($elements as $key => &$element) {
      if (Element::property($key) || !is_array($element)) {
        continue;
      }

      // Populate element if value exists.
      if ($element['#type'] === 'hidden' && isset($values[$key])) {
        $element['#value'] = $values[$key];
      }

      $this->populateHiddenElements($element, $values);
    }
  }

  /**
   * {@inheritdoc}
   */
  public function alterForm(array &$form, FormStateInterface $form_state, WebformSubmissionInterface $webform_submission) {
    // Get Webform elements.
    $elements = $form['elements'];

    // Get submission data.
    $data = $webform_submission->getData();

    // Prepopulate data using query string parameters.
    $this->prepopulateData($data);

    // Populate Webform hidden elements with Webform submission data.
    $this->populateHiddenElements($elements, $data);

    // Append elements to the form.
    $form['elements'] = $elements;
  }

  /**
   * {@inheritdoc}
   */
  public function submitForm(array &$form, FormStateInterface $form_state, WebformSubmissionInterface $webform_submission) {
    $data = $webform_submission->getData();
    $webform = $webform_submission->getWebform();
    $request = \Drupal::request();

    // Set the `conversionpage` to the page at which the form was originally
    // submitted.
    $data['conversionpage'] = $request->getPathInfo();

    // Allow cookie overrides.
    // Lowercase keys to avoid SQL primary key conflicts.
    if (!empty($_COOKIE['uagc_module'])) {
      $lfs_cookie = json_decode($_COOKIE['uagc_module'], true);
    }
    if (!isset($lfs_cookie) || !is_array($lfs_cookie)) {
      $lfs_cookie = [];
    }
    $cookie = array_change_key_case($lfs_cookie, CASE_LOWER);

    // Allow querystring overrides.
    // Lowercase keys to avoid SQL primary key conflicts.
    $query = array_change_key_case($request->query->all(), CASE_LOWER);

    // Merge cookie, querystring, and submitted form data.
    // Order of preference:
    // 1. User input data,
    // 2. Cookie values,
    // 3. Querystring values,
    // 4. Hardcoded values.
    $user_input = [];
    foreach ($webform->getElementsInitializedFlattenedAndHasValue() as $name => $element) {
      if ($element['#type'] !== 'hidden' && $element['#type'] !== 'webform_computed_twig') {
        $user_input[$name] = $data[$name];
      }
    }
    $merged_data = $user_input + $cookie + $query + $data;

    if (isset($merged_data['referrer'])) {
      $merged_data['referrer'] = urlencode($merged_data['referrer']);
    }

    // Set the Webform submission data.
    $webform_submission->setData($merged_data);

    // Set the form state values. Required for form confirmation redirect.
    // @see LFSShortWebformFormHandler::confirmForm().
    $form_state->setValues($merged_data);
  }

  /**
   * {@inheritdoc}
   */
  public function confirmForm(array &$form, FormStateInterface $form_state, WebformSubmissionInterface $webform_submission) {
    $webform = $webform_submission->getWebform();
    $confirmation_type = $webform->getSetting('confirmation_type');

    if ($confirmation_type === 'url' || $confirmation_type === 'url_message') {
      $confirmation_url = trim($webform->getSetting('confirmation_url') ?: '');
      // Remove base path from root-relative URL.
      // Only applies for Drupa; sites within a sub directory.
      $confirmation_url = preg_replace('/^' . preg_quote(base_path(), '/') . '/', '/', $confirmation_url);

      // Get system path.
      /** @var \Drupal\Core\Path\AliasManagerInterface $path_alias_manager */
      $path_alias_manager = \Drupal::service('path_alias.manager');
      $confirmation_url = $path_alias_manager->getPathByAlias($confirmation_url);

      if ($redirect_url = \Drupal::pathValidator()->getUrlIfValid($confirmation_url)) {
        if ($confirmation_type === 'url_message') {
          $this->messageManager->display(WebformMessageManagerInterface::SUBMISSION_CONFIRMATION_MESSAGE);
        }
        // If confirmation type is a proper URL, redirect to it (passing data
        // via the querystring).
        // Note: Use $form_state here, rather than $webform_submission,
        // because changes to $webform_submission don't carry over from the
        // custom submit handler.
        $values = $form_state->getValues();
        $redirect_url->setOptions(['query' => $values]);

        $this->setTrustedRedirectUrl($form_state, $redirect_url);
        return;
      }

      // If confirmation URL is invalid display message.
      $this->messageManager->display(WebformMessageManagerInterface::SUBMISSION_CONFIRMATION_MESSAGE);
      $route_options['query']['webform_id'] = $webform->id();
    }
  }

  /**
  * {@inheritdoc}
  */
  public function getMessage(WebformSubmissionInterface $webform_submission) {
    // TODO: Implement getMessage() method.
  }

  /**
  * {@inheritdoc}
  */
  public function sendMessage(WebformSubmissionInterface $webform_submission, array $message) {
    // TODO: Implement sendMessage() method.
  }

  /**
  * {@inheritdoc}
  */
  public function hasRecipient(WebformSubmissionInterface $webform_submission, array $message) {
    // TODO: Implement hasRecipient() method.
  }

  /**
  * {@inheritdoc}
  */
  public function resendMessageForm(array $message) {
    // TODO: Implement resendMessageForm() method.
  }

  /**
  * {@inheritdoc}
  */
  public function getMessageSummary(array $message) {
    // TODO: Implement getMessageSummary() method.
  }

  /**
  * {@inheritdoc}
  */
  public function removeExcludeDefinitions(array $definitions) {
    // TODO: Implement removeExcludeDefinitions() method.
  }

  /**
   * Set form state to redirect to a trusted redirect response.
   *
   * @param \Drupal\Core\Form\FormStateInterface $form_state
   *   The current state of the form.
   * @param \Drupal\Core\Url $url
   *   A URL object.
   */
  protected function setTrustedRedirectUrl(FormStateInterface $form_state, Url $url) {
    $form_state->setResponse(new TrustedRedirectResponse($url->setAbsolute()->toString()));
  }

}
