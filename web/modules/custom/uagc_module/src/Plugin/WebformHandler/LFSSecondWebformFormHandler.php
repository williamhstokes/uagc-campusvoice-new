<?php

namespace Drupal\uagc_module\Plugin\WebformHandler;

use Drupal\Core\Render\Element;
use Drupal\Core\Database\Database;
use libphonenumber\PhoneNumberUtil;
use libphonenumber\PhoneNumberFormat;
use Drupal\Core\Form\FormStateInterface;
use libphonenumber\NumberParseException;
use GuzzleHttp\Exception\RequestException;
use Drupal\Core\Cache\CacheBackendInterface;
use Drupal\Core\Messenger\MessengerInterface;
use Drupal\webform\Plugin\WebformHandlerBase;
use Drupal\webform\WebformSubmissionInterface;
use Drupal\webform\Plugin\WebformHandlerMessageInterface;

/**
 * Form submission handler.
 *
 * @WebformHandler(
 *   id = "second-lfs",
 *   label = @Translation("Second Lead Flow System"),
 *   category = @Translation("Ashford University"),
 *   description = @Translation("Sends form submissions to the LFS"),
 *   cardinality = \Drupal\webform\Plugin\WebformHandlerInterface::CARDINALITY_UNLIMITED,
 *   results = \Drupal\webform\Plugin\WebformHandlerInterface::RESULTS_PROCESSED,
 * )
 */
class LFSSecondWebformFormHandler extends WebformHandlerBase implements WebformHandlerMessageInterface
{

  /**
   * {@inheritdoc}
   */
  public function defaultConfiguration()
  {
    return [
      'url' => '',
      'debug' => FALSE,
    ];
  }

  /**
   * {@inheritdoc}
   */
  public function buildConfigurationForm(array $form, FormStateInterface $form_state)
  {
    // create settings box
    $form['settings'] = [
      '#type' => 'details',
      '#title' => $this->t('Settings'),
      '#open' => TRUE,
    ];
    // add fields to settings box
    $form['settings']['url'] = [
      '#type' => 'url',
      '#title' => $this->t('Lead Flow System URL'),
      '#description' => $this->t('The URL at which the Lead Flow System can receive submissions.'),
      '#default_value' => $this->configuration['url'],
    ];
    $form['settings']['header'] = [
      '#type' => 'textarea',
      '#title' => $this->t('Lead Flow System Header'),
      '#description' => $this->t('Lead Flow System header.'),
      '#default_value' => $this->configuration['header'],
    ];
    // Create debug Box
    $form['debug'] = [
      '#type' => 'details',
      '#title' => $this->t('Debugging'),
      '#open' => $this->configuration['debug'] ? TRUE : FALSE,
    ];
    $form['debug']['debug'] = [
      '#type' => 'checkbox',
      '#title' => $this->t('Enable debugging'),
      '#description' => $this->t('If checked, sent requests will be displayed onscreen to all users.'),
      '#default_value' => $this->configuration['debug'],
    ];
    // add fields to debug box
    return $form;
  }

  /**
   * {@inheritdoc}
   */
  public function submitConfigurationForm(array &$form, FormStateInterface $form_state)
  {
    parent::submitConfigurationForm($form, $form_state);

    $values = $form_state->getValues();
    $this->configuration['url'] = $values['settings']['url'];
    $this->configuration['header'] = $values['settings']['header'];
    $this->configuration['debug'] = $values['debug']['debug'];
  }

  /**
   * Prepopulate element data.
   *
   * @param array $data
   *   An array of default.
   */
  protected function prepopulateData(array &$data)
  {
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
  protected function populateHiddenElements(array &$elements, array $values)
  {
    foreach ($elements as $key => &$element) {
      if (Element::property($key) || !is_array($element)) {
        continue;
      }

      // Populate element if value exists.
      if ($element['#type'] === 'hidden' && isset($values[$key])) {
        $element['#default_value'] = $values[$key];
      }

      $this->populateHiddenElements($element, $values);
    }
  }

  /**
   * {@inheritdoc}
   */
  public function alterForm(array &$form, FormStateInterface $form_state, WebformSubmissionInterface $webform_submission)
  {
    // Get Webform elements.
    $elements = $form['elements'];

    // Get submission data.
    $data = $webform_submission->getData();

    // Prepopulate data using query string parameters.
    $this->prepopulateData($data);

    // Populate Webform hidden elements with YAML form submission data.
    $this->populateHiddenElements($elements, $data);

    // Append elements to the form.
    $form['elements'] = $elements;
  }

  /**
   * {@inheritdoc}
   */
  public function preSave(WebformSubmissionInterface $webform_submission)
  {

    $data = $webform_submission->getData();
    $webform = $webform_submission->getWebform();
    $request = \Drupal::request();

    $uri = $webform_submission->get('uri')->value;

    if (strlen($uri) > 2000) {
      $uri = substr($uri, 0, 1999);
      $webform_submission->set('uri', $uri);
    }

    // Set LFS status to unsubmitted, to be changed on a successful submission.
    $data['lfs_status'] = UAGC_MODULE_STATUS_UNSUBMITTED;

    //Handle degree_placeholder degrees with stacked ampersands that are used for masking.
    //We have to send a valid id, so we reuse other ones with ampersands appended.
    //Gotta clean up before sending to LFS.
    if (empty($data['clientdegreeid']) === false && strpos($data['clientdegreeid'], '@')) {
      $data['clientdegreeid'] = str_replace('@', '', $data['clientdegreeid']);
    }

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

    // Add pathInfo and remove q attribute.
    $query['pagesuccess'] = $_SERVER['REQUEST_SCHEME'] . '://' . $_SERVER['HTTP_HOST'] . $request->getPathInfo();
    unset($query['q']);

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
    if (empty($webform_submission->sid->getValue()) === false) {
      $submission = \Drupal\webform\Entity\WebformSubmission::load($webform_submission->sid->getValue()[0]['value']);
      $currentData = $submission->getData();

      foreach ($currentData as $key => $val) {
        if ($key === 'lfs_status') {
          continue;
        }

        //Restore original data to prevent changed urls and data loss surrounding origins and referers.
        //This prevents form updates on save outside of the lfs_status field, so once a form submission is entered it can't be altered.
        $merged_data[$key] = $currentData[$key];
      }
    }
    $webform_submission->setData($merged_data);
  }

  /**
   * {@inheritdoc}
   */
  public function postSave(WebformSubmissionInterface $webform_submission, $update = TRUE)
  {
    $is_results_disabled = $webform_submission->getWebform()->getSetting('results_disabled');
    $submission_state = $webform_submission->getState();

    $is_complete = $webform_submission->isCompleted();

    $submission_lfs_status = $webform_submission->getData()['lfs_status'];

    $is_new_submission = ($submission_state === WebformSubmissionInterface::STATE_COMPLETED);
    $is_resubmission = ($submission_state === WebformSubmissionInterface::STATE_UPDATED && $is_complete);
    $should_submit = (($is_new_submission || $is_resubmission) && ($submission_lfs_status === UAGC_MODULE_STATUS_UNSUBMITTED));
    if ($is_results_disabled || $should_submit) {
      $message = $this->getMessage($webform_submission);
      error_log('+++++++++++++++++++++++++++++++++++++++++++++');
      error_log(print_r($message, true));
      error_log('+++++++++++++++++++++++++++++++++++++++++++++');

      $submission_status = $this->sendMessage($webform_submission, $message);

      error_log('+++++++++++++++++++++++++++++++++++++++++++++');
      error_log(print_r($submission_status, true));
      error_log('+++++++++++++++++++++++++++++++++++++++++++++');

      if ($submission_status) {
        $query = Database::getConnection()->update('webform_submission_data');

        // Get only webform submissions from the LFS.
        $query->condition('webform_id', [UAGC_MODULE_FORM_NAME, UAGC_MODULE_FORM_NAME_INT, UAGC_MODULE_MODAL_FORM_NAME, UAGC_MODULE_MODAL_FORM_INT_NAME], 'IN');

        // Get only the submission we just submitted.
        $query->condition('sid', $webform_submission->id());

        // Update the LFS status to submitted.
        $query->condition('name', 'new_lfs_status');
        $query->fields(['value' => UAGC_MODULE_STATUS_SUBMITTED]);

        $query->execute();
      } else {
        \Drupal::cache()->set('cron_lfs_failed', true, CacheBackendInterface::CACHE_PERMANENT);
      }
    }
  }

  /**
   * {@inheritdoc}
   */
  public function getMessage(WebformSubmissionInterface $webform_submission)
  {
    $message = $webform_submission->getData();
    return $message;
  }

  /**
   * {@inheritdoc}
   */
  public function sendMessage(WebformSubmissionInterface $webform_submission, array $message)
  {
    unset($message['lfs_status']);

    if (isset($message['phone1']) && !empty($message['phone1'])) {
      $detectCountry = \Drupal::service('uagc_maxmind.detect_country');
      $data = $detectCountry->detectCountry();
      $country = isset($data['country']) ? $data['country'] : 'US';
      $phoneUtil = PhoneNumberUtil::getInstance();
      $phone = $message['phone1'];
      try {
        $phoneFormated = preg_replace('/[^0-9\+]/', '', $phone);
        $phoneDidgits = preg_replace('/[^0-9]/', '', $phone);
        $intPhoneNum = $phoneFormated;
        if (
          strlen($phoneDidgits) > 10 &&
          in_array($country, ['US', 'CA']) &&
          strpos($phoneDidgits, '1') === 0
        ) {
          $intPhoneNum = substr($phoneDidgits, 1, 10);
        } else if (
          strlen($phoneDidgits) > 10
        ) {
          $intPhoneNum = substr($phoneDidgits, 0, 10);
        } else {
          $intPhoneNum = $phoneDidgits;
        }
        $phone = $intPhoneNum;
        // $phoneNumberProto = $phoneUtil->parse($intPhoneNum, $country, NULL, TRUE);
        // $isValid = $phoneUtil->isValidNumber($phoneNumberProto);
        // $isPossibleNum = $phoneUtil->isPossibleNumber($phoneNumberProto);
        // if ($isValid || $isPossibleNum) {
        //   $phone = $phoneUtil->format($phoneNumberProto, PhoneNumberFormat::E164);
        //   if (in_array($country, ['US', 'CA'])) {
        //     $phone = str_replace('+1', '', $phone);
        //   }
        //   else {
        //     $phone = str_replace('+', '', $phone);
        //   }
        // }
      } catch (NumberParseException $e) {
      }
      $message['phone1'] = $phone;
    }

    $requestBody = http_build_query($message);

    // Configure message variables.
    $variables = [
      '@url' => $this->configuration['url'],
      '@header' => $this->configuration['header'],
      '@data' => $requestBody,
    ];

    try {
      \Drupal::logger('custom_module')->info('Secound API Parameters: @response', ['@response' => json_encode($message)]);
      // Try to submit to the LFS.
      $header = $this->configuration['header'];
      $phpArray = json_decode($header, true);
      \Drupal::logger('custom_module')->info('API header: @header', ['@header' => $header]);
      $postdata = [
        'form_params' => $message,
        'connect_timeout' => 5,
        'verify' => FALSE,
      ];
      if (!empty($phpArray))
        $postdata['headers'] = $phpArray;
      $request = \Drupal::httpClient()
        ->request('POST', $this->configuration['url'], $postdata);
      $response_body = $request->getBody()->getContents();
      \Drupal::logger('custom_module')->info('Try API Response: @response', ['@response' => $response_body]);

      $decodedResponse = json_decode($response_body, true);
      if (!is_array($decodedResponse) || !isset($decodedResponse['responsePayload'])) {
        \Drupal::logger('custom_module')->info('Invalid response format.');
      }
      $validJson = str_replace('=>', ':', $decodedResponse['responsePayload']);
      $responsePayload = json_decode($validJson, true);
      if (isset($responsePayload['portalActivationLink']) && filter_var($responsePayload['portalActivationLink'], FILTER_VALIDATE_URL)) {
        $portalActivationLink = filter_var($responsePayload['portalActivationLink'], FILTER_SANITIZE_URL);
        \Drupal::logger('custom_module')->info("Secure Portal Activation Link: " . htmlspecialchars($portalActivationLink, ENT_QUOTES, 'UTF-8'));
        $query = Database::getConnection()->update('webform_submission_data');
        $query->condition('webform_id', [UAGC_MODULE_FORM_NAME, UAGC_MODULE_FORM_NAME_INT, UAGC_MODULE_MODAL_FORM_NAME, UAGC_MODULE_MODAL_FORM_INT_NAME], 'IN');
        $query->condition('sid', $webform_submission->id());
        $query->condition('name', 'portal_activation_link');
        $query->fields(['value' => htmlspecialchars($portalActivationLink, ENT_QUOTES, 'UTF-8')]);
        $query->execute();
      } else {
        \Drupal::logger('custom_module')->info('Invalid URL detected or missing.');
      }

      $response = <<<EOF
Submission sent to the LFS at @url, received response:

<pre>HTTP/@version @code @reason
@headers
Body:
@body
</pre>
EOF;

      $response_headers = [];
      foreach ($request->getHeaders() as $name => $values) {
        $response_headers[] = $name . ": " . implode(", ", $values);
      }

      // Log the submission.
      \Drupal::logger('webform.lfs')->notice($response, $variables + [
        '@version' => $request->getProtocolVersion(),
        '@code' => $request->getStatusCode(),
        '@reason' => $request->getReasonPhrase(),
        '@headers' => implode("\n", $response_headers),
        '@body' => (string) $request->getBody(),
      ]);

      // Debug by displaying onscreen.
      if ($this->configuration['debug']) {
        $output = $this->t('The following data has been sent to the LFS at @url: @data @country', $variables);
        \Drupal::messenger()->addMessage($output, MessengerInterface::TYPE_STATUS);
      }

      return UAGC_MODULE_STATUS_SUBMITTED;
    } catch (\Exception $e) {
      \Drupal::logger('custom_module')->info('Catch API Response: @response', ['@response' => $e->getMessage()]);
      // Log the failure.
      \Drupal::logger('webform.lfs')->warning('Submission to the LFS at @url failed. @country', $variables);

      // Debug by displaying onscreen.
      // if ($this->configuration['debug']) {
      //   $output = $this->t('Failed to submit the following data to the LFS at @url: @data. @country', $variables);
      //   \Drupal::messenger()->addMessage($output, MessengerInterface::TYPE_WARNING);
      // }
      return UAGC_MODULE_STATUS_UNSUBMITTED;
    }

    return UAGC_MODULE_STATUS_UNSUBMITTED;
  }

  /**
   * {@inheritdoc}
   */
  public function hasRecipient(WebformSubmissionInterface $webform_submission, array $message)
  {
    // TODO: Implement hasRecipient() method.
  }

  /**
   * {@inheritdoc}
   */
  public function resendMessageForm(array $message)
  {
    // TODO: Implement resendMessageForm() method.
  }

  /**
   * {@inheritdoc}
   */
  public function getMessageSummary(array $message)
  {
    // TODO: Implement getMessageSummary() method.
  }
}
