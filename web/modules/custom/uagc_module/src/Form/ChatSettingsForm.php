<?php

namespace Drupal\uagc_module\Form;

use Drupal\Core\Form\ConfigFormBase;
use Drupal\Core\Form\FormStateInterface;

/**
 * Configure UAGC settings for this site.
 */
class ChatSettingsForm extends ConfigFormBase {

  /**
   * {@inheritdoc}
   */
  public function getFormId() {
    return 'uagc_module_chat_settings';
  }

  /**
   * {@inheritdoc}
   */
  protected function getEditableConfigNames() {
    return ['uagc_module.settings'];
  }

  /**
   * {@inheritdoc}
   */
  public function buildForm(array $form, FormStateInterface $form_state) {

    $form['chatbot_avatar_img_url'] = [
      '#type' => 'textfield',
      '#title' => $this->t('chatbotAvatarImgURL'),
      '#default_value' => $this->config('uagc_module.settings')->get('chatbot_avatar_img_url'),
    ];
    $form['chatbot_company_logo_url'] = [
      '#type' => 'textfield',
      '#title' => $this->t('smallCompanyLogoImgURL'),
      '#default_value' => $this->config('uagc_module.settings')->get('chatbot_company_logo_url'),
    ];
    $form['init_param_0'] = [
      '#type' => 'textfield',
      '#title' => $this->t('initParam0'),
      '#default_value' => $this->config('uagc_module.settings')->get('init_param_0'),
    ];
    $form['init_param_1'] = [
      '#type' => 'textfield',
      '#title' => $this->t('initParam1'),
      '#default_value' => $this->config('uagc_module.settings')->get('init_param_1'),
    ];
    $form['init_param_3'] = [
      '#type' => 'textfield',
      '#title' => $this->t('initParam3'),
      '#default_value' => $this->config('uagc_module.settings')->get('init_param_3'),
    ];
    $form['init_param_4'] = [
      '#type' => 'textfield',
      '#title' => $this->t('initParam04'),
      '#default_value' => $this->config('uagc_module.settings')->get('init_param_4'),
    ];

    $form['opt_base_live_agent_content_url'] = [
      '#type' => 'textfield',
      '#title' => $this->t('baseLiveAgentContentURL'),
      '#default_value' => $this->config('uagc_module.settings')->get('opt_base_live_agent_content_url'),
    ];
    $form['opt_deployment_id'] = [
      '#type' => 'textfield',
      '#title' => $this->t('deploymentId'),
      '#default_value' => $this->config('uagc_module.settings')->get('opt_deployment_id'),
    ];
    $form['opt_button_id'] = [
      '#type' => 'textfield',
      '#title' => $this->t('buttonId'),
      '#default_value' => $this->config('uagc_module.settings')->get('opt_button_id'),
    ];
    $form['opt_base_live_agent_url'] = [
      '#type' => 'textfield',
      '#title' => $this->t('baseLiveAgentURL'),
      '#default_value' => $this->config('uagc_module.settings')->get('opt_base_live_agent_url'),
    ];
    $form['opt_esw_live_agent_dev_name'] = [
      '#type' => 'textfield',
      '#title' => $this->t('eswLiveAgentDevName'),
      '#default_value' => $this->config('uagc_module.settings')->get('opt_esw_live_agent_dev_name'),
    ];
    $form['is_offline_support_enabled'] = [
      '#type' => 'checkbox',
      '#title' => $this->t('isOfflineSupportEnabled'),
      '#default_value' => $this->config('uagc_module.settings')->get('is_offline_support_enabled'),
      '#return_value' => TRUE,
    ];

    $form['request_path'] = [
      '#type' => "details",
      '#title' => $this->t("Request Path"),
      '#open' => TRUE,
    ];
    $form['request_path']['pages'] = [
      '#type' => 'textarea',
      '#title' => $this->t('Pages'),
      '#default_value' => $this->config('uagc_module.settings')->get('pages'),
      '#description' => $this->t("Specify pages by using their paths. Enter one path per line. The '*' character is a wildcard. An example path is %user-wildcard for every user page. %front is the front page.", [
        '%user-wildcard' => '/user/*',
        '%front' => '<front>',
      ]),
    ];
    $form['request_path']['negate']['#type'] = 'radios';
    $form['request_path']['negate']['#default_value'] = (int) $this->config('uagc_module.settings')->get('negate');
    $form['request_path']['negate']['#title_display'] = 'invisible';
    $form['request_path']['negate']['#options'] = [
      $this->t('Show for the listed pages'),
      $this->t('Hide for the listed pages'),
    ];

    return parent::buildForm($form, $form_state);
  }

  /**
   * {@inheritdoc}
   */
  public function validateForm(array &$form, FormStateInterface $form_state) {
    parent::validateForm($form, $form_state);
  }

  /**
   * {@inheritdoc}
   */
  public function submitForm(array &$form, FormStateInterface $form_state) {
    $this->config('uagc_module.settings')
      ->set('negate', $form_state->getValue('negate'))
      ->set('pages', $form_state->getValue('pages'))
      ->set('chatbot_avatar_img_url', $form_state->getValue('chatbot_avatar_img_url'))
      ->set('chatbot_company_logo_url', $form_state->getValue('chatbot_company_logo_url'))
      ->set('init_param_0', $form_state->getValue('init_param_0'))
      ->set('init_param_1', $form_state->getValue('init_param_1'))
      ->set('init_param_3', $form_state->getValue('init_param_3'))
      ->set('init_param_4', $form_state->getValue('init_param_4'))
      ->set('opt_base_live_agent_content_url', $form_state->getValue('opt_base_live_agent_content_url'))
      ->set('opt_deployment_id', $form_state->getValue('opt_deployment_id'))
      ->set('opt_button_id', $form_state->getValue('opt_button_id'))
      ->set('opt_base_live_agent_url', $form_state->getValue('opt_base_live_agent_url'))
      ->set('opt_esw_live_agent_dev_name', $form_state->getValue('opt_esw_live_agent_dev_name'))
      ->set('is_offline_support_enabled', $form_state->getValue('is_offline_support_enabled'))
      ->save();
    parent::submitForm($form, $form_state);
  }

}
