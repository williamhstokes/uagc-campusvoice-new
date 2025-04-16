<?php

namespace Drupal\uagc_module\Form;

use Drupal\Core\Form\ConfigFormBase;
use Drupal\Core\Form\FormStateInterface;

/**
 * Configure UAGC settings for this site.
 */
class ModalRfiForm extends ConfigFormBase {

  /**
   * {@inheritdoc}
   */
  public function getFormId() {
    return 'uagc_module_modal_rfi';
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
    $form['visit_cnt_threshold'] = [
      '#type' => 'number',
      '#title' => $this->t('Visit Count Threshold'),
      '#default_value' => $this->config('uagc_module.settings')->get('visit_cnt_threshold'),
      '#min' => 0,
      '#max' => 10,
    ];
    $form['enable_for_desk'] = [
      '#type' => 'checkbox',
      '#title' => $this->t('Enable for Desktop'),
      '#default_value' => $this->config('uagc_module.settings')->get('enable_for_desk'),
    ];
    $form['enable_for_mob'] = [
      '#type' => 'checkbox',
      '#title' => $this->t('Enable for Mobile'),
      '#default_value' => $this->config('uagc_module.settings')->get('enable_for_mob'),
    ];
    return parent::buildForm($form, $form_state);
  }

  /**
   * {@inheritdoc}
   */
  public function submitForm(array &$form, FormStateInterface $form_state) {
    $this->config('uagc_module.settings')
      ->set('visit_cnt_threshold', $form_state->getValue('visit_cnt_threshold'))
      ->save();
    $this->config('uagc_module.settings')
      ->set('enable_for_mob', $form_state->getValue('enable_for_mob'))
      ->save();
    $this->config('uagc_module.settings')
      ->set('enable_for_desk', $form_state->getValue('enable_for_desk'))
      ->save();
    parent::submitForm($form, $form_state);
  }

}
