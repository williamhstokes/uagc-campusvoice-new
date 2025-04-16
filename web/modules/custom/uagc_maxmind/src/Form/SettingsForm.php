<?php

namespace Drupal\uagc_maxmind\Form;

use PharData;
use GuzzleHttp\Client;
use Drupal\Core\File\FileSystem;
use Drupal\Core\Form\ConfigFormBase;
use Drupal\uagc_maxmind\UpdateFileDB;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\File\FileSystemInterface;
use Drupal\Core\Config\ConfigFactoryInterface;
use Drupal\Core\Entity\EntityTypeManagerInterface;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Drupal\Core\DependencyInjection\ContainerInjectionInterface;

/**
 * Configure uagc_maxmind settings for this site.
 */
class SettingsForm extends ConfigFormBase implements ContainerInjectionInterface {

  protected $updateMaxMindFile;

  /**
   * Constructs an UpdateSettingsForm object.
   *
   * @param \Drupal\Core\Config\ConfigFactoryInterface $config_factory
   *   The factory for configuration objects.
   * @param \Drupal\uagc_maxmind\UpdateFileDB $updateMaxMindFile
   *   The MaxMind update service.
   */
  public function __construct(ConfigFactoryInterface $config_factory, UpdateFileDB $updateMaxMindFile) {
    parent::__construct($config_factory);

    $this->updateMaxMindFile = $updateMaxMindFile;
  }

  /**
   * {@inheritdoc}
   */
  public static function create(ContainerInterface $container) {
    return new static(
      $container->get('config.factory'),
      $container->get('uagc_maxmind.update_db')
    );
  }

  /**
   * {@inheritdoc}
   */
  public function getFormId() {
    return 'uagc_maxmind_settings';
  }

  /**
   * {@inheritdoc}
   */
  protected function getEditableConfigNames() {
    return ['uagc_maxmind.settings'];
  }

  /**
   * {@inheritdoc}
   */
  public function buildForm(array $form, FormStateInterface $form_state) {

    $path = $this->updateMaxMindFile->getRealDirPath() . '/GeoLite2-City.mmdb';
    $key = $this->config('uagc_maxmind.settings')->get('geolite2_key');
    if (!empty($path) && file_exists($path)) {
      $form['path'] = [
        '#markup' => 'File uploaded to: ' . $path,
      ];
    }
    $form['geolite2_key'] = [
      '#type' => 'textfield',
      '#title' => $this->t('MaxMind Key'),
      '#default_value' => $key,
      '#name' => 'geolite2_key',
    ];
    return parent::buildForm($form, $form_state);
  }

  /**
   * {@inheritdoc}
   */
  public function validateForm(array &$form, FormStateInterface $form_state) {
    if ($form_state->getValue('geolite2_key') == '') {
      $form_state->setErrorByName('geolite2_key', $this->t('Please enter MaxMind key.'));
    }
    parent::validateForm($form, $form_state);
  }

  /**
   * {@inheritdoc}
   */
  public function submitForm(array &$form, FormStateInterface $form_state) {
    $key = $form_state->getValue('geolite2_key');
    $this->config('uagc_maxmind.settings')
      ->set('geolite2_key', $key)
      ->save();
    if (!empty($key)) {
      $this->updateMaxMindFile->updateFile();
    }

    parent::submitForm($form, $form_state);
  }

}
