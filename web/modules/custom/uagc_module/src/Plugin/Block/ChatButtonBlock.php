<?php

namespace Drupal\uagc_module\Plugin\Block;

use Drupal\Core\Access\AccessResult;
use Drupal\Core\Block\BlockBase;
use Drupal\Core\Config\ConfigFactoryInterface;
use Drupal\Core\Path\CurrentPathStack;
use Drupal\Core\Path\PathMatcherInterface;
use Drupal\Core\Plugin\ContainerFactoryPluginInterface;
use Drupal\Core\Session\AccountInterface;
use Drupal\path_alias\AliasManagerInterface;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Symfony\Component\HttpFoundation\RequestStack;

/**
 * Provides a chat button block.
 *
 * @Block(
 *   id = "uagc_module_chat_button_block",
 *   admin_label = @Translation("Chat Button Block"),
 *   category = @Translation("Custom")
 * )
 */
class ChatButtonBlock extends BlockBase implements ContainerFactoryPluginInterface {

  /**
   * The alias manager.
   *
   * @var \Drupal\path_alias\AliasManagerInterface
   */
  protected $aliasManager;

  /**
   * The path matcher.
   *
   * @var \Drupal\Core\Path\PathMatcherInterface
   */
  protected $pathMatcher;

  /**
   * The request stack.
   *
   * @var \Symfony\Component\HttpFoundation\RequestStack
   */
  protected $requestStack;

  /**
   * The current path.
   *
   * @var \Drupal\Core\Path\CurrentPathStack
   */
  protected $currentPath;

  /**
   * The config factory service.
   *
   * @var \Drupal\Core\Config\ConfigFactoryInterface
   */
  protected $configFactory;

  /**
   * Constructs a new ChatButtonBlock instance.
   *
   * @param array $configuration
   *   The plugin configuration, i.e. an array with configuration values keyed
   *   by configuration option name. The special key 'context' may be used to
   *   initialize the defined contexts by setting it to an array of context
   *   values keyed by context names.
   * @param string $plugin_id
   *   The plugin_id for the plugin instance.
   * @param mixed $plugin_definition
   *   The plugin implementation definition.
   * @param \Drupal\path_alias\AliasManagerInterface $alias_manager
   *   The alias manager.
   * @param \Drupal\Core\Path\PathMatcherInterface $path_matcher
   *   The path matcher.
   * @param \Symfony\Component\HttpFoundation\RequestStack $request_stack
   *   The request stack.
   * @param \Drupal\Core\Path\CurrentPathStack $current_path
   *   The current path.
   * @param \Drupal\Core\Config\ConfigFactoryInterface $config_factory
   *   The config factory service.
   */
  public function __construct(array $configuration, $plugin_id, $plugin_definition, AliasManagerInterface $alias_manager, PathMatcherInterface $path_matcher, RequestStack $request_stack, CurrentPathStack $current_path, ConfigFactoryInterface $config_factory) {
    parent::__construct($configuration, $plugin_id, $plugin_definition);
    $this->aliasManager = $alias_manager;
    $this->pathMatcher = $path_matcher;
    $this->requestStack = $request_stack;
    $this->currentPath = $current_path;
    $this->configFactory = $config_factory;
  }

  /**
   * {@inheritdoc}
   */
  public static function create(ContainerInterface $container, array $configuration, $plugin_id, $plugin_definition) {
    return new static(
      $configuration,
      $plugin_id,
      $plugin_definition,
      $container->get('path_alias.manager'),
      $container->get('path.matcher'),
      $container->get('request_stack'),
      $container->get('path.current'),
      $container->get('config.factory')
    );
  }

  /**
   * {@inheritdoc}
   */
  protected function blockAccess(AccountInterface $account) {
    // @DCG Evaluate the access condition here.
    $condition = $this->evaluate();
    $condition = $this->configFactory->get('uagc_module.settings')->get('negate') ? !$condition : $condition;
    return AccessResult::allowedIf($condition);
  }

  /**
   * {@inheritdoc}
   */
  public function build() {
    $build = [
      '#markup' => '',
    ];
    $build['#attached']['library'][] = 'uagc/chat';
    $build['#cache']['contexts'][] = 'url.path';
    $build['#cache']['tags'][] = 'config:uagc_module.settings';
    $build['#attached']['drupalSettings']['uagc_module']['settings'] = [
      'chatbotAvatarImgURL' => $this->configFactory->get('uagc_module.settings')->get('chatbot_avatar_img_url'),
      'smallCompanyLogoImgURL' => $this->configFactory->get('uagc_module.settings')->get('chatbot_company_logo_url'),
      'initParam0' => $this->configFactory->get('uagc_module.settings')->get('init_param_0'),
      'initParam1' => $this->configFactory->get('uagc_module.settings')->get('init_param_1'),
      'initParam3' => $this->configFactory->get('uagc_module.settings')->get('init_param_3'),
      'initParam4' => $this->configFactory->get('uagc_module.settings')->get('init_param_4'),

      'baseLiveAgentContentURL' => $this->configFactory->get('uagc_module.settings')->get('opt_base_live_agent_content_url'),
      'deploymentId' => $this->configFactory->get('uagc_module.settings')->get('opt_deployment_id'),
      'buttonId' => $this->configFactory->get('uagc_module.settings')->get('opt_button_id'),
      'baseLiveAgentURL' => $this->configFactory->get('uagc_module.settings')->get('opt_base_live_agent_url'),
      'eswLiveAgentDevName' => $this->configFactory->get('uagc_module.settings')->get('opt_esw_live_agent_dev_name'),
      'isOfflineSupportEnabled' => $this->configFactory->get('uagc_module.settings')->get('is_offline_support_enabled'),
    ];
    return $build;
  }

  /**
   * {@inheritdoc}
   */
  public function evaluate() {
    // Convert path to lowercase. This allows comparison of the same path
    // with different case. Ex: /Page, /page, /PAGE.
    $pages = mb_strtolower($this->configFactory->get('uagc_module.settings')->get('pages'));
    if (!$pages) {
      return TRUE;
    }

    $request = $this->requestStack->getCurrentRequest();
    // Compare the lowercase path alias (if any) and internal path.
    $path = $this->currentPath->getPath($request);
    // Do not trim a trailing slash if that is the complete path.
    $path = $path === '/' ? $path : rtrim($path, '/');
    $path_alias = mb_strtolower($this->aliasManager->getAliasByPath($path));

    return $this->pathMatcher->matchPath($path_alias, $pages) || (($path != $path_alias) && $this->pathMatcher->matchPath($path, $pages));
  }

}
