<?php

namespace Drupal\uagc_module\Plugin\Field\FieldWidget;

use Drupal\Core\Field\WidgetBase;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\Field\FieldItemListInterface;
use Drupal\link\Plugin\Field\FieldWidget\LinkWidget;

/**
 * Plugin implementation of the 'link_field_widget' widget.
 *
 * @FieldWidget(
 *   id = "link_field_widget",
 *   module = "uagc_module",
 *   label = @Translation("Link field widget"),
 *   field_types = {
 *     "link"
 *   }
 * )
 */
class LinkFieldWidget extends LinkWidget {

  /**
   * {@inheritdoc}
   */
  public static function defaultSettings() {
    return [
      'use_color' => FALSE,
    ] + parent::defaultSettings();
  }

  /**
   * {@inheritdoc}
   */
  public function settingsForm(array $form, FormStateInterface $form_state) {
    $elements = parent::settingsForm($form, $form_state);

    $elements['use_color'] = [
      '#type' => 'checkbox',
      '#title' => $this->t('Use colors'),
      '#default_value' => $this->getSetting('use_color'),
    ];

    return $elements;
  }

  /**
   * {@inheritdoc}
   */
  public function formElement(FieldItemListInterface $items, $delta, array $element, array &$form, FormStateInterface $form_state) {
    $item = $items[$delta];
    $useColor = $this->settings['use_color'];

    $element = parent::formElement($items, $delta, $element, $form, $form_state);
    if ($useColor) {
      $element['options']['color'] = [
        '#type' => 'checkbox',
        '#title' => 'Use secondary color',
        '#default_value' => $item->options['color'] ?? 0,
      ];
    }
    return $element;
  }

}
