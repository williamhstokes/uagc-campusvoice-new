<?php

namespace Drupal\uagc_module\Plugin\WebformHandler;

use Drupal\Core\Database\Database;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\Render\Element;
use Drupal\webform\Plugin\WebformHandlerBase;
use Drupal\webform\Plugin\WebformHandlerMessageInterface;
use Drupal\webform\WebformSubmissionInterface;

/**
* Form submission handler.
*
* @WebformHandler(
*   id = "academicpartnerhandler",
*   label = @Translation("Academic Partner Email Handler"),
*   category = @Translation("UAGC"),
*   description = @Translation("Sends form submission alerts for Academic Partnership requests"),
*   cardinality = \Drupal\webform\Plugin\WebformHandlerInterface::CARDINALITY_UNLIMITED,
*   results = \Drupal\webform\Plugin\WebformHandlerInterface::RESULTS_PROCESSED,
* )
*/
class AcademicPartnerWebFormHandler extends WebformHandlerBase implements WebformHandlerMessageInterface {

  /**
  * {@inheritdoc}
  */
  public function defaultConfiguration() {
    return [
      'url' => '',
      'debug' => FALSE,
    ];
  }

  /**
  * {@inheritdoc}
  */
  public function buildConfigurationForm(array $form, FormStateInterface $form_state) {
    // create settings box
    $form['settings'] = [
      '#type' => 'details',
      '#title' => $this->t('Settings'),
      '#open' => TRUE,
    ];
    // add fields to settings box
    $form['settings']['email'] = [
      '#type' => 'textfield',
      '#title' => $this->t('Academic Partnership Reception Email'),
      '#description' => $this->t('The email to which the Academic Partnership notification will be sent.'),
      '#default_value' => $this->configuration['email'],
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
  public function submitConfigurationForm(array &$form, FormStateInterface $form_state) {
    parent::submitConfigurationForm($form, $form_state);

    $values = $form_state->getValues();
    $this->configuration['email'] = $values['settings']['email'];
    $this->configuration['debug'] = $values['debug']['debug'];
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

    // Populate Webform hidden elements with YAML form submission data.
    $this->populateHiddenElements($elements, $data);

    // Append elements to the form.
    $form['elements'] = $elements;
  }

  public function preSave(WebformSubmissionInterface $webform_submission) {
    $data = $webform_submission->getData();

    if ($data['alert_email_sent'] !== '1') {
      $data['alert_email_sent'] = 0;
    }

    $webform_submission->setData($data);
  }

  /**
   * {@inheritdoc}
   */
  public function postSave(WebformSubmissionInterface $webform_submission, $update = TRUE) {
    $data = $webform_submission->getData();

    if ($data['alert_email_sent'] !== '1') {
      $this->sendMessage($webform_submission, $data);
    }
  }

  /**
   * {@inheritdoc}
   */
  public function getMessage(WebformSubmissionInterface $webform_submission) {
    $message = $webform_submission->getData();

    return $message;
  }

  public static function getInterests() {
    $interests = \Drupal::entityTypeManager()->getStorage('taxonomy_term')->loadByProperties(['vid' => 'interest']);
    $interests_options = [];

    foreach ($interests as $interest) {
      $interest_name = $interest->name->value;
      $interests_options[] = $interest_name;
    }

    $interests_options[] = 'Undecided';
    return $interests_options;
  }

  public static function getDegrees() {
    $degrees = \Drupal::entityTypeManager()->getStorage('node')->loadByProperties(['type' => 'degree']);
    $degree_options = [];

    foreach ($degrees as $degree) {
      if ($degree->isPublished() == 1) {
        $degree_lead_id = $degree->field_degree_lead_id->value;
        $degree_name = $degree->title->value;
        $degree_options[$degree_lead_id] = $degree_name;
      }
    }

    // Degrees
    $degrees = \Drupal::entityTypeManager()->getStorage('node')->loadByProperties(['type' => 'degree_placeholder']);

    foreach ($degrees as $degree) {
      if ($degree->isPublished() == 1) {
        $degree_lead_id = (string) $degree->field_degree_lead_id->value;

        foreach ($degree_options as $key => $value) {
          if ((string)$key === $degree_lead_id) {
            $degree_lead_id =((string)$degree_lead_id).'@';
            reset($degree_options);
          }
        }

        for ($i = 0; $i < count($degree_options); $i++) {
          if ($degree_options[$i]['ci'] === $degree_lead_id) {
            $degree_lead_id =((string)$degree_lead_id).'@';
            $i = 0;
          }
        }

        $degree_options[$degree_lead_id] = $degree->title->value;
      }
    }

    $degree_options[1829] = 'Undecided';
    $degree_options[1830] = 'Undecided';
    $degree_options[1831] = 'Undecided';
    $degree_options[1832] = 'Undecided';
    $degree_options[1833] = 'Undecided';
    $degree_options[1834] = 'Undecided';
    $degree_options[1835] = 'Undecided';
    $degree_options[1836] = 'Undecided';
    $degree_options[1837] = 'Undecided';
    $degree_options[1838] = 'Undecided';
    $degree_options[1839] = 'Undecided';

    return $degree_options;
  }

  /**
  * {@inheritdoc}
  */
  public function sendMessage(WebformSubmissionInterface $webform_submission, array $message) {
    $mailManager = \Drupal::service('plugin.manager.mail');

    $nameMapping = array(
      'firstname' =>'First Name',
      'lastname' =>'Last Name',
      'emailaddress' =>'Email Address',
      'state' =>'State of Residency',
      'college_of_interest' =>'Area of Interest',
      'clientdegreeid' =>'Degree of Interest',
      'registerednurse' => 'Licensed RN?',
      'current_college_institution' => 'Current College/Institution',
      'do_you_have_any_u_s_military_affiliation_' => 'Affiliated with the Military?',
      'please_select_affiliation' => 'Military Affiliation',
      'please_select_military_branch_' =>  'Military Branch'
    );

    $skipFields = array('alert_email_sent');
    $degrees = self::getDegrees();
    $interests = self::getInterests();

    $email = $this->configuration['email'];
    $langcode = \Drupal::languageManager()->getCurrentLanguage()->getId();
    $params = array();
    $params['message'] = 'New Academic Partnership Submission form submission:

      ';

    foreach ($message as $key => $value) {
      if (in_array($key, $skipFields, true) === true) {
        continue;
      }

      if (array_key_exists($key, $nameMapping) === true) {
        if ($key == 'clientdegreeid') {
          if (empty($degrees[$value]) == false){
            $value = $degrees[$value];
          }

        }
        else if ($key == 'college_of_interest') {
          if (empty($interests[$value]) == false) {
            $value = $interests[$value];
          }
        }

        $params['message'].= $nameMapping[$key]. ': ' . $value. '

        ';
      }
    }

    $params['title'] = 'New Academic Partner form submission on www.uagc.edu';

    //This is a default for the form submissions if nothing gets set.  When you find this, go set the email
    //up correctly in the CCPA form settings.  Thanks.
    if ($email == '') {
      $email = 'frederick.dizon@zovio.com';
    }

    $result = $mailManager->mail('uagc_module', 'lfs_fail_alert', $email, $langcode, $params, NULL, true);
    if ($result['result'] != TRUE) {
      $message = t('There was a problem sending your email notification to @email.', array('@email' => $email));
      //drupal_set_message($message, 'error');
      \Drupal::logger('mail-log')->error($message);
      return FALSE;
    }

    $message = t('An email notification has been sent to @email ', array('@email' => $email));
    //drupal_set_message($message);
    \Drupal::logger('mail-log')->notice($message);

    $query = Database::getConnection()->update('webform_submission_data');

    // Get only webform submissions from the LFS.
    $query->condition('webform_id', 'academic_partner_rfi');

    // Get only the submission we just submitted.
    $query->condition('sid', $webform_submission->id());

    // Update the LFS status to submitted.
    $query->condition('name', 'alert_email_sent');
    $query->fields(['value' => 1]);

    $query->execute();

    return TRUE;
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
}
