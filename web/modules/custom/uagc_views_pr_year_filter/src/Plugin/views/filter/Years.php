<?php
/**
 * @file
 * Definition of Drupal\uagc_views_pr_year_filter\Plugin\views\filter\NodeTitles.
 */

namespace Drupal\uagc_views_pr_year_filter\Plugin\views\filter;

use Drupal\views\Plugin\views\display\DisplayPluginBase;
use Drupal\views\Plugin\views\filter\InOperator;
use Drupal\views\ViewExecutable;

/**
 * Filters by given list of node title options.
 *
 * @ingroup views_filter_handlers
 *
 * @ViewsFilter("uagc_views_pr_year_filter_years")
 */
class Years extends InOperator
{
        /**
         * {@inheritdoc}
         */
        public function init(ViewExecutable $view, DisplayPluginBase $display, array &$options = null)
        {
            parent::init($view, $display, $options);
            $this->valueTitle = t('Year');
            $this->definition['options callback'] = array($this, 'generateOptions');
        }
 
        /**
         * Override the query so that no filtering takes place if the user doesn't
         * select any options.
         */
        public function query()
        {
            if (!empty($this->value)) {
                parent::query();
            }
        }
 
      /**
       * Skip validation if no options have been chosen so we can use it as a
       * non-filter.
       */
        public function validate()
        {
            if (!empty($this->value)) {
                parent::validate();
            }
        }
 
        /**
         * Helper function that generates the options.
         * @return array
         */
        public function generateOptions()
        {
            // Query press releases and get available years.
            $db = \Drupal::database();
            $stmt = $db->select('node__field_pr_year', 't')
                       ->fields('t', array('field_pr_year_value'))
                       ->orderBy('field_pr_year_value', 'DESC')
                       ->distinct(true)
                       ->execute();

            $res = $stmt->fetchAll();

            $years = array();
            foreach ($res as $r) {
                $years[$r->field_pr_year_value] = $r->field_pr_year_value;
            }

            return $years;
        
            // Array keys are used to compare with the table field values.
            //$years = range(2000, date('Y', strtotime('+1 year')));
            //$years = array_reverse($years);
            //$values = array_combine($years, $years);
            //return $values;
        }
}
