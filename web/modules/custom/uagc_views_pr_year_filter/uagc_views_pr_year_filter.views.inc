<?php

/**
 * Implements hook_views_data_alter().
 */
function uagc_views_pr_year_filter_views_data_alter(array &$data) {
  $data['node__field_pr_year']['field_pr_year_value'] = array(
    'title' =>
t('Filter by Year'), 'group' => t('Content'), 'filter' => array( 'id' =>
'uagc_views_pr_year_filter_years', ), ); }
