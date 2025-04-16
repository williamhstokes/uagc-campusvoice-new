<?php declare(strict_types = 1);

namespace Drupal\uagc_module\Plugin\Block;

use Drupal\views\Views;
use Drupal\Core\Block\BlockBase;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\Entity\EntityTypeManagerInterface;
use Drupal\Core\Plugin\ContainerFactoryPluginInterface;
use Symfony\Component\DependencyInjection\ContainerInterface;

/**
 * Provides an events block block.
 *
 * @Block(
 *   id = "uagc_module_events_block",
 *   admin_label = @Translation("Events Block"),
 *   category = @Translation("Custom"),
 * )
 */
final class EventsBlock extends BlockBase implements ContainerFactoryPluginInterface {

  /**
   * Constructs the plugin instance.
   */
  public function __construct(
    array $configuration,
    $plugin_id,
    $plugin_definition,
    private readonly EntityTypeManagerInterface $entityTypeManager,
  ) {
    parent::__construct($configuration, $plugin_id, $plugin_definition);
  }

  /**
   * {@inheritdoc}
   */
  public static function create(ContainerInterface $container, array $configuration, $plugin_id, $plugin_definition): self {
    return new self(
      $configuration,
      $plugin_id,
      $plugin_definition,
      $container->get('entity_type.manager'),
    );
  }

  /**
   * {@inheritdoc}
   */
  public function defaultConfiguration(): array {
    return [
      'tags' => [],
    ];
  }

  /**
   * {@inheritdoc}
   */
  public function blockForm($form, FormStateInterface $form_state): array {

    $form['tags'] = [
      '#title' => $this->t('Tags'),
      '#default_value' => $this->configuration['tags'],
      '#type' => 'entity_autocomplete',
      '#target_type' => 'taxonomy_term',
      '#tags' => TRUE,
      '#validate_reference' => FALSE,
      '#selection_settings' => ['target_bundles' => ['event_tag']],
    ];
    return $form;
  }

  /**
   * {@inheritdoc}
   */
  public function blockSubmit($form, FormStateInterface $form_state): void {
    $this->configuration['tags'] = $form_state->getValue('tags');
  }

  /**
   * {@inheritdoc}
   */
  public function build(): array {
    $tags = implode('+', $this->configuration['tags']);
    $args = array_merge(['events', 'default'],  [$tags]);
    $view = call_user_func_array('views_embed_view', $args);

    $build['content'] = $view;
    return $build;
  }

}
