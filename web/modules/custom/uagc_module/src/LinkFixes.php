<?php
namespace Fancy;

class LinkFixes {

  public static function correctTheLinks() {

    $urls = self::getUrlCollection();
    $arrUrl = [];

    foreach ($urls as $array) {
      if (empty($arrUrl[$array[0]])) {
        $arrUrl[$array[0]] = [];
      }
      $arrUrl[$array[0]][$array[1]] = $array[2];
    }

    foreach ($arrUrl as $pageUrl => $arrUrls) {
      $path = \Drupal::service('path_alias.manager')->getPathByAlias($pageUrl);

      if (preg_match('/node\/(\d+)/', $path, $matches)) {
        $node = \Drupal\node\Entity\Node::load($matches[1]);

        self::recursiveFieldGrabReplace($node, $node->getType(), $arrUrls);
        $node->save();
      }
    }

    die();
  }

  public static function recursiveFieldGrabReplace(&$entity, $entityType, $arrUrls) {
    $fields = $entity->getFieldDefinitions();
    foreach ($fields as $fieldName => $v) {
      $fieldType = $v->getType();

      if ($fieldType === 'text_with_summary') {
        $html = $entity->get($fieldName)->getValue();

        foreach ($arrUrls as $src => $dest) {
          $matchPattern = str_replace('/', '\/', $src);
          preg_match('/href="'.$matchPattern.'(?:#.*)?"/', $html[0]['value'], $matches);

          foreach ($matches as $match) {
            $html[0]['value'] = preg_replace( '/' .str_replace('/', '\/', $match) . '/', 'href="' . $dest . '"', $html[0]['value']);
          }
        }
        $entity->set($fieldName, $html);
      }

      if ($fieldType === 'string_long') {
        echo ' STRING _ LONG';
        $html = $entity->get($fieldName)->value;
        var_dump($html);
        foreach ($arrUrls as $src => $dest) {
          $matchPattern = str_replace('/', '\/', $src);
          preg_match('/href="'.$matchPattern.'(?:#.*)?"/', $html[0]['value'], $matches);

          foreach ($matches as $match) {
            $html[0]['value'] = preg_replace( '/' .str_replace('/', '\/', $match) . '/', 'href="' . $dest . '"', $html[0]['value']);
          }
        }

        $entity->set($fieldName, $html);
      }

      if ($fieldType ==='text_long') {
        echo ' TEXT _ LONG';
        $html = $entity->get($fieldName)->value;
        foreach ($arrUrls as $src => $dest) {
          $matchPattern = str_replace('/', '\/', $src);
          preg_match('/href="'.$matchPattern.'(?:#.*)?"/', $html, $matches);

          foreach ($matches as $match) {
            $html = preg_replace( '/' .str_replace('/', '\/', $match) . '/', 'href="' . $dest . '"', $html);
          }

        }

        $entity->{$fieldName}->value = $html;
        $entity->{$fieldName}->format = 'full_html';


    }

      if ($fieldType === 'string'){
        echo 'STRING ';
        $html = $entity->get($fieldName)->value;
        foreach ($arrUrls as $src => $dest) {
          $matchPattern = str_replace('/', '\/', $src);
          preg_match('/href="'.$matchPattern.'(?:#.*)?"/', $html[0]['value'], $matches);

          foreach ($matches as $match) {
            $html[0]['value'] = preg_replace( '/' .str_replace('/', '\/', $match) . '/', 'href="' . $dest . '"', $html[0]['value']);
          }
        }

        $entity->set($fieldName, $html);
      }

      if ($fieldType === 'link') {
        ECHO 'LINK!';
        $val = $entity->get($fieldName)->getValue()[0];
        if (strpos($val['uri'], 'entity:node') === 0) {
          $path  = \Drupal::service('path.alias_manager')->getAliasByPath('/' . str_replace('entity:', '', $val['uri']));
          $val['uri'] = 'internal:'.$path;
        }

        foreach ($arrUrls as $src => $dest) {
          $matchPattern = str_replace('/', '\/', $src);
          preg_match('/internal:'.$matchPattern.'(?:#.*)?/', $val['uri'], $matches);
          foreach ($matches as $match) {
            $val['uri'] = preg_replace( '/' .str_replace('/', '\/', $match) . '/', 'internal:' . $dest, $val['uri']);
          }

          echo $val['uri'] . '<br />';
        }

        $entity->set($fieldName, $val);

        echo $fieldName . '<br />';
      }

      if ($fieldType === 'entity_reference_revisions') {
        $fieldSettings = $v->getSettings();
        $handler = $fieldSettings['handler'];

        if ($handler == 'default:paragraph') {
          $paragraphs = $entity->get($fieldName)->getValue();
          if ($paragraphs !== null and count($paragraphs) > 0) {
            foreach($paragraphs as $p) {
              if (empty($p['target_id']) === false) {
                $pg = \Drupal\paragraphs\Entity\Paragraph::load( $p['target_id'] );
                self::recursiveFieldGrabReplace($pg, 'paragraph', $arrUrls);
                $pg->save();
              }
            }
          }
        }
      }
    }
  }

  /**
   * Some links.
   *
   * @return array
   *   Array of urls.
   */
  public static function getUrlCollection() {
    $urls = [
      ['/admissions', '/smart-track', '/student-experience/fast-track-graduate-degree'],
      ['/admissions', '/admissions/bachelors-admissions-requirements', '/admissions/bachelors'],
      ['/admissions', '/admissions/bachelors-admissions-requirements', '/admissions/bachelors'],
      ['/admissions', '/admissions/pre-app', '/admissions'],
      ['/admissions', '/admissions/pre-app', '/admissions'],
      ['/admissions', '/admissions/transferring/traditional-college-credit', '/admissions/traditional'],
      ['/admissions', '/admissions/process', '/admissions'],
      ['/admissions', '/admissions/process', '/admissions'],
      ['/admissions', '/admissions/process', '/admissions'],
      ['/online-degrees/doctoral/organizational-leadership', '/admissions/doctoral-admission-requirements', '/admissions/doctorate'],
      ['/about/leadership/dr-iris-lafferty', '/tuition-financial-aid/scholarships-grants', '/tuition-financial-aid/scholarships'],
      ['/about/leadership/dr-iris-lafferty', '/tuition-financial-aid/education-partnerships', '/partnerships/academic'],
      ['/about/leadership/dr-iris-lafferty', '/tuition-financial-aid/education-partnerships', '/partnerships/academic'],
      ['/about/leadership', '/about/university-leadership/katie-scheie', '/about/leadership/katie-scheie'],
      ['/about/leadership/dr-iris-lafferty', '/tuition-financial-aid/scholarships-grants', '/tuition-financial-aid/scholarships'],
      ['/about/leadership/dr-iris-lafferty', '/tuition-financial-aid/education-partnerships', '/partnerships/academic'],
      ['/about/leadership/dr-iris-lafferty', '/tuition-financial-aid/education-partnerships', '/partnerships/academic'],
      ['/about/leadership/jim-smith', '/tuition-financial-aid/scholarships-grants', '/tuition-financial-aid/scholarships'],
      ['/about/leadership/jim-smith', '/tuition-financial-aid/education-partnerships', '/partnerships/academic'],
      ['/about/leadership/jim-smith', '/tuition-financial-aid/education-partnerships', '/partnerships/academic'],
      ['/about/leadership/paul-pastorek', '/tuition-financial-aid/scholarships-grants', '/tuition-financial-aid/scholarships'],
      ['/about/leadership/paul-pastorek', '/tuition-financial-aid/education-partnerships', '/partnerships/academic'],
      ['/about/leadership/paul-pastorek', '/tuition-financial-aid/education-partnerships', '/partnerships/academic'],
      ['/about/leadership/sarah-steinberg', '/tuition-financial-aid/scholarships-grants', '/tuition-financial-aid/scholarships'],
      ['/about/leadership/sarah-steinberg', '/tuition-financial-aid/education-partnerships', '/partnerships/academic'],
      ['/about/leadership/sarah-steinberg', '/tuition-financial-aid/education-partnerships', '/partnerships/academic'],
      ['/about/leadership/tom-bourgeois', '/tuition-financial-aid/scholarships-grants', '/tuition-financial-aid/scholarships'],
      ['/about/leadership/tom-bourgeois', '/tuition-financial-aid/education-partnerships', '/partnerships/academic'],
      ['/about/leadership/tom-bourgeois', '/tuition-financial-aid/education-partnerships', '/partnerships/academic'],
      ['/about/university-leadership/monique-cook', '/tuition-financial-aid/scholarships-grants', '/tuition-financial-aid/scholarships'],
      ['/about/university-leadership/monique-cook', '/tuition-financial-aid/education-partnerships', '/partnerships/academic'],
      ['/about/university-leadership/monique-cook', '/tuition-financial-aid/education-partnerships', '/partnerships/academic'],
      ['/about/university-leadership/tommy-screen', '/tuition-financial-aid/scholarships-grants', '/tuition-financial-aid/scholarships'],
      ['/about/university-leadership/tommy-screen', '/tuition-financial-aid/education-partnerships', '/partnerships/academic'],
      ['/about/university-leadership/tommy-screen', '/tuition-financial-aid/education-partnerships', '/partnerships/academic'],
      ['/about/why-uagc/quality', '/institutional-data/assessments/institutional-learning-outcomes', '/institutional-data/assessments/learning-outcomes'],
      ['/about/why-uagc/quality', '/academics/honors-program	https://www.uagc.edu/catalog/general-academic-information-policies#honors-program'],
      ['/admissions', '/smart-track', '/student-experience/fast-track-graduate-degree'],
      ['/admissions', '/admissions/bachelors-admissions-requirements', '/admissions/bachelors'],
      ['/admissions', '/admissions/bachelors-admissions-requirements', '/admissions/bachelors'],
      ['/admissions', '/admissions/pre-app', '/admissions'],
      ['/admissions', '/admissions/pre-app', '/admissions'],
      ['/admissions', '/admissions/transferring/traditional-college-credit', '/admissions/traditional'],
      ['/admissions', '/admissions/process', '/admissions'],
      ['/admissions', '/admissions/process', '/admissions'],
      ['/admissions', '/admissions/process', '/admissions'],
      ['/admissions/faq', '/online-degrees/phd-programs', '/online-degrees/doctoral'],
      ['/admissions/masters', '/admissions/masters-admission-requirements', '/admissions/masters'],
      ['/admissions/masters', '/admissions/international-admission-requirements', '/admissions/international'],
      ['/admissions/masters', '/transcript-request', '/student-experience/transcript-request'],
      ['/admissions/masters', '/tuition-financial-aid/scholarships-grants', '/tuition-financial-aid/grants'],
      ['/admissions/non-traditional', '/catalog/general-academic-information-policies', '/catalog/general-academic-info-policies/general-academic-policies'],
      ['/admissions/non-traditional', '/success/academic-partnership/dallas-college', '/partnerships/academic/dallas-college'],
      ['/admissions/non-traditional', '/admissions/catalog/general-academic-information-policies', '/catalog/general-academic-info-policies/general-academic-policies'],
      ['/admissions/traditional', '/catalog/general-academic-information-policies', '/catalog/general-academic-info-policies/general-academic-policies'],
      ['/admissions/traditional', '/catalog/general-academic-information-policies', '/catalog/general-academic-info-policies/general-academic-policies'],
      ['/admissions/traditional', '/success/academic-partnership/maricopa', '/partnerships/academic/maricopa-community-college'],
      ['/admissions/traditional', '/success/academic-partnership/uma', '/partnerships/academic/uma'],
      ['/admissions/traditional', '/success/academic-partnership/mzeroa', '/partnerships/academic/mzeroa'],
      ['/admissions/traditional', '/success/academic-partnership/dallas-college', '/partnerships/academic/dallas-college'],
      ['/blog/10-questions-new-college-students-frequently-ask', '/tuition-financial-aid/education-partnerships', '/partnerships/academic'],
      ['/blog/10-questions-new-college-students-frequently-ask', '/admissions/transferring/non-traditional-credit', '/admissions/non-traditional'],
      ['/blog/10-questions-new-college-students-frequently-ask', '/student-experience/week-in-the-life', '/admissions/week-in-the-life'],
      ['/blog/10-questions-new-college-students-frequently-ask', '/admissions/transferring', '/admissions/traditional'],
      ['/blog/10-tips-for-networking-how-to-improve-your-conversations', '/faculty/bill-davis', '/about/faculty/bill-davis'],
      ['/blog/3-reasons-it-is-necessary-to-take-gen-499-the-general-education-capstone-course', '/online-degrees/courses/general-education', '/catalog/course-description/gen-general-education'],
      ['/blog/4-things-every-marketer-must-know-the-marketing-mix', '/online-degrees/courses/marketing', '/blog/4-things-every-marketer-must-know-the-marketing-mix'],
      ['/blog/5-effective-leadership-attributes-for-emerging-leaders', '/faculty/bill-davis', '/about/faculty/bill-davis'],
      ['/blog/5-effective-leadership-attributes-for-emerging-leaders', '/faculty/charlie-minnick', '/about/faculty/charlie-minnick'],
      ['/blog/5-steps-to-choosing-the-right-college-major', '/online-degrees/courses/communications', '/catalog/course-description/com-communications'],
      ['/blog/6-ways-career-services-can-supercharge-your-job-search', '/student-experience/alumni-association', '/student-experience/alumni/alumni-association'],
      ['/blog/6-ways-team-leaders-inspire-creativity-and-innovation', '/faculty/bill-davis', '/about/faculty/bill-davis'],
      ['/blog/a-leaders-lessons-on-career-balance-and-growth', '/about/university-leadership/katie-scheie', '/about/leadership/katie-scheie'],
      ['/blog/a-leaders-lessons-on-career-balance-and-growth', '/about/university-leadership/paul-pastorek', '/about/leadership/paul-pastorek'],
      ['/blog/a-leaders-random-yet-purposeful-path-to-coo', '/about/university-leadership/katie-scheie', '/about/leadership/katie-scheie'],
      ['/blog/accounting-vs-finance-whats-the-difference', '/online-degrees/careers/finance	/online-degrees/business'],
      ['/blog/accounting-vs-finance-whats-the-difference', '/faculty/don-frey', '/about/faculty/don-frey'],
      ['/blog/accounting-vs-finance-whats-the-difference', '/online-degrees/careers/accounting', '/online-degrees/business'],
      ['/blog/accounting-vs-finance-whats-the-difference', '/online-degrees/accounting-finance', '/online-degrees/business'],
      ['/blog/advocating-for-victims-in-the-criminal-justice-system', '/faculty/shari-schwartz', '/about/faculty/shari-schwartz'],
      ['/blog/advocating-for-victims-in-the-criminal-justice-system', '/degrees/careers/criminal-justice', '/online-degrees/bachelors/criminal-justice'],
      ['/blog/april-2019-faculty-of-the-month-professor-tisha-shipley', '/degrees/bachelors-early-childhood-education-online	https://uagc.prod.acquia-sites.com/online-degrees/bachelors/early-childhood-education'],
      ['/blog/april-2019-faculty-of-the-month-professor-tisha-shipley', '/faculty/stephanie-heald', '/about/faculty/stephanie-heald'],
      ['/blog/april-2019-faculty-of-the-month-professor-tisha-shipley', '/faculty/tisha-shipley', '/faculty/tisha-shipley'],
      ['/blog/april-2020-faculty-of-the-month-dr-william-woods', '/degrees/masters-organizational-management-online', '/degrees/masters-organizational-management-online'],
      ['/blog/april-2020-faculty-of-the-month-dr-william-woods', '/faculty/william-woods', '/about/faculty/william-woods'],
      ['/blog/associate-vs-bachelors-which-is-the-right-degree-for-you', '/degree-finder	/online-degree/find-your-degree'],
      ['/blog/being-best-friends-guided-their-way-to-graduation-day', '/student-experience/week-in-the-life', '/admissions/week-in-the-life'],
      ['/blog/can-you-get-a-masters-degree-in-a-different-field-than-your-bachelors-degree', '/smart-track', '/student-experience/fast-track-graduate-degree'],
      ['/blog/can-you-get-a-masters-degree-in-a-different-field-than-your-bachelors-degree', '/online-degrees/phd-programs', '/online-degrees/doctoral/education'],
      ['/blog/can-you-get-a-masters-degree-in-a-different-field-than-your-bachelors-degree', '/faculty/mingzhen-bao', '/about/faculty/mingzhen-bao'],
      ['/blog/can-you-get-a-masters-degree-in-a-different-field-than-your-bachelors-degree', '/faculty/barbara-zorn', '/faculty/about/faculty/barbara-zorn'],
      ['/blog/career-advice-how-to-prepare-for-your-job-search-after-graduation', '/student-experience/career-services-support-team', '/student-experience/career-services-support'],
      ['/blog/checklist-for-going-back-to-college-as-an-adult', '/admissions/transferring/non-traditional-credit', '/admissions/transferring/non-traditional-credit'],
      ['/blog/checklist-for-going-back-to-college-as-an-adult', '/admissions/transferring', '/admissions/traditional'],
      ['/blog/checklist-for-going-back-to-college-as-an-adult', '/blog/10-questions-about-going-back-to-school', '/blog'],
      ['/blog/checklist-for-going-back-to-college-as-an-adult', '/admissions/tech-readiness-assessment', '/admissions/returning-student'],
      ['/blog/competition-and-complacency-in-global-business', '/faculty/maja-zelihic', '/about/faculty/maja-zelihic'],
      ['/blog/competition-and-complacency-in-global-business', '/degrees/masters-organizational-management-online', '/online-degrees/masters/organizational-management'],
      ['/blog/competition-and-complacency-in-global-business', '/degrees/masters-organizational-management-online', '/online-degrees/masters/organizational-management'],
      ['/blog/december-faculty-of-the-month-dr-tim-rice', '/faculty/timothy-rice', '/about/faculty/timothy-rice'],
      ['/blog/develop-these-skills-to-be-an-effective-leader', '/faculty/bill-davis', '/about/faculty/bill-davis'],
      ['/blog/do-you-lead-or-follow-in-times-of-change-change-leadership-guide', '/faculty/bill-davis', '/about/faculty/bill-davis'],
      ['/blog/doctoral-degree-vs-masters-degree-which-is-right-for-me', '/online-degrees/phd-programs', '/online-degrees/doctoral'],
      ['/blog/doctoral-degree-vs-masters-degree-which-is-right-for-me', '/faculty/irene-stein-phd', '/about/faculty/irene-stein-phd'],
      ['/blog/does-an-online-masters-degree-require-a-gre', '/admissions/process', '/admissions'],
      ['/blog/does-an-online-masters-degree-require-a-gre', '/online-degrees/phd-programs', '/online-degrees/doctoral'],
      ['/blog/dr-emad-rahim-interview', '/faculty/bill-davis', '/about/faculty/bill-davis'],
      ['/blog/dr-emad-rahim-interview', '/degrees/phd-organizational-leadership-online', '/degrees/phd-organizational-leadership-online'],
      ['/blog/everything-you-need-to-know-about-the-UAGC-application-process', '/online-degrees/careers', '/online-degrees'],
      ['/blog/execution-and-measurement-two-steps-for-success-and-relevance', '/faculty/bill-davis', '/about/faculty/bill-davis'],
      ['/blog/faculty-of-the-month-dr-michelle-rosser-majors', '/academics/college-of-arts-and-sciences', '/college-of-arts-and-sciences'],
      ['/blog/faculty-of-the-month-july-2020-dr-peggy-sundstrom', '/degrees/phd-organizational-leadership-online', '/online-degrees/doctoral/organizational-leadership'],
      ['/blog/faculty-of-the-month-july-2020-dr-peggy-sundstrom', '/faculty/peggy-sundstrom', '/about/faculty/peggy-sundstrom'],
      ['/blog/faculty-of-the-month-may-2020-yvonne-lozano', '/faculty/yvonne-m-lozano', '/about/faculty/yvonne-m-lozano'],
      ['/blog/february-2019-faculty-of-the-month-dr-jackie-kyger', '/blog/by-the-numbers-spring-2018-graduation-infographic', '/blog'],
      ['/blog/february-2019-faculty-of-the-month-dr-jackie-kyger', '/faculty/jackie-w-kyger', '/about/faculty/jackie-w-kyger'],
      ['/blog/february-2020-faculty-of-the-month-dr-mingzhen-bao', '/faculty/mingzhen-bao', '/about/faculty/mingzhen-bao'],
      ['/blog/four-qualities-of-successful-leaders', '/faculty/bill-davis', '/about/faculty/bill-davis'],
      ['/blog/graduating-with-a-masters-in-human-resource-management-what-jobs-are-available', '/online-degrees/courses/business', '/catalog/course-description/bus-business'],
      ['/blog/graduating-with-a-masters-in-human-resource-management-what-jobs-are-available', '/online-degrees/courses/human-resources-management', '/catalog/course-description/hrm-human-resources-management'],
      ['/blog/graduating-with-a-masters-in-human-resource-management-what-jobs-are-available', '/online-degrees/courses/human-resources-management', '/catalog/course-description/hrm-human-resources-management'],
      ['/blog/graduating-with-a-masters-in-human-resource-management-what-jobs-are-available', '/faculty/katie-thiry', '/about/faculty/katie-thiry'],
      ['/blog/groups-teams-and-positive-interdependence-suggestions-for-managing-organizational-change', '/faculty/bill-davis', '/about/faculty/bill-davis'],
      ['/blog/health-care-administration-vs-health-care-management', '/online-degrees/healthcare-administration', '/online-degrees/health-care'],
      ['/blog/hispanics-and-our-constitution', '/constitution', '/constitution/article-iv'],
      ['/blog/hispanics-and-our-constitution', '/faculty/john-ackerman', '/about/faculty/john-ackerman'],
      ['/blog/honors-students-become-online-best-friends', '/academics/honors-program',	'/catalog/general-academic-info-policies/honors-program'],
      ['/blog/honors-students-become-online-best-friends', '/degrees/online-courses/honors', '/catalog/course-description'],
      ['/blog/how-a-legally-blind-business-school-graduate-is-using-his-degree-to-influence-the-world', '/student-experience/access-wellness', '/student-experience/student-access-wellness-office'],
      ['/blog/how-influence-works-in-organizations', '/faculty/bill-davis', '/about/faculty/bill-davis'],
      ['/blog/how-influence-works-in-organizations', '/faculty/michael-reilly', '/faculty/michael-reilly'],
      ['/blog/how-long-does-it-take-to-become-a-nurse', '/admissions/transferring/traditional-college-credit', '/admissions/traditional'],
      ['/blog/how-long-does-it-take-to-become-a-nurse', '/degrees/bachelors-nursing-online', '/online-degrees/bachelors/nursing'],
      ['/blog/how-long-does-it-take-to-become-a-nurse', '/admissions/rn-to-bsn-admission-requirements', '/catalog/undergraduate-programs/college-of-arts-and-sciences-undergraduate-programs-and-requirements/#bachelor-of-science-in-nursing'],
      ['/blog/how-long-does-it-take-to-become-a-nurse', '/faculty/latonya-santo-edd-msn-rn', '/about/faculty/latonya-santo-edd-msn-rn'],
      ['/blog/how-long-does-it-take-to-earn-a-ba-in-business-administration', '/tuition-financial-aid/scholarships-grants', '/tuition-financial-aid/grants'],
      ['/blog/how-long-does-it-take-to-earn-a-ba-in-business-administration', '/student-experience/champs', '/student-experience/peer-mentoring'],
      ['/blog/how-long-does-it-take-to-earn-a-ba-in-business-administration', '/degrees/online-courses/management', '/catalog/course-description/'],
      ['/blog/how-long-does-it-take-to-earn-a-ba-in-business-administration', '/faculty/ronald-beach', '/about/faculty/ronald-beach'],
      ['/blog/how-long-does-it-take-to-earn-a-ba-in-business-administration', '/degrees/business-administration-degrees-online', '/online-degrees/bachelors/business-administration'],
      ['/blog/how-long-does-it-take-to-earn-a-doctoral-degree', '/admissions/transferring/traditional-college-credit', '/admissions/traditional'],
      ['/blog/how-long-does-it-take-to-earn-a-doctoral-degree', '/online-degrees/phd-programs', '/online-degrees/doctoral/education'],
      ['/blog/how-long-does-it-take-to-earn-a-doctoral-degree', '/online-degrees/phd/organizational-leadership', '/online-degrees/doctoral/organizational-leadership'],
      ['/blog/how-long-does-it-take-to-earn-a-doctoral-degree', '/online-degrees/phd/education', '/online-degrees/doctoral/education'],
      ['/blog/how-long-does-it-take-to-earn-a-doctoral-degree', '/online-degrees/phd-doctorate/human-services', '/online-degrees/doctoral/human-services'],
      ['/blog/how-long-does-it-take-to-get-a-masters-degree', '/smart-track', '/student-experience/fast-track-graduate-degree'],
      ['/blog/how-long-does-it-take-to-get-a-masters-degree', '/admissions/masters-admission-requirements', '/admissions/masters'],
      ['/blog/how-long-does-it-take-to-get-a-masters-degree', '/blog/cheryl-brown-success-story', '/student-experience/success-stories/cheryl-brown'],
      ['/blog/how-smart-track-changed-the-course-for-three-students', '/smart-track', '/student-experience/fast-track-graduate-degree'],
      ['/blog/how-smart-track-changed-the-course-for-three-students', '/smart-track', '/student-experience/fast-track-graduate-degree'],
      ['/blog/how-smart-track-changed-the-course-for-three-students', '/smart-track', '/student-experience/fast-track-graduate-degree'],
      ['/blog/how-smart-track-changed-the-course-for-three-students', '/degrees/masters-psychology-online', '/online-degrees/masters/psychology'],
      ['/blog/how-smart-track-changed-the-course-for-three-students', '/degrees/masters-psychology-online', '/online-degrees/masters/psychology'],
      ['/blog/how-smart-track-changed-the-course-for-three-students', '/blog/christina-bowie-success-story', '/blog/christina-bowie-success-story'],
      ['/blog/how-to-become-a-mobile-app-developer-is-it-right-for-you', '/degrees/emphasis/web-mobile-app-technology', '/online-degrees/emphasis/web-mobile-app-technology'],
      ['/blog/how-to-become-a-mobile-app-developer-is-it-right-for-you', '/degrees/emphasis/web-mobile-app-technology', '/online-degrees/emphasis/web-mobile-app-technology'],
      ['/blog/how-to-become-a-mobile-app-developer-is-it-right-for-you', '/degrees/emphasis/web-mobile-app-technology', '/online-degrees/emphasis/web-mobile-app-technology'],
      ['/blog/how-to-find-and-be-a-mentor', '/student-experience/champs', '/student-experience/champs'],
      ['/blog/how-to-transfer-credits-from-another-college', '/admissions/transferring/traditional-college-credit', '/admissions/transferring/traditional-college-credit'],
      ['/blog/how-to-transfer-credits-from-another-college', '/admissions/transferring/non-traditional-credit', '/admissions/transferring/non-traditional-credit'],
      ['/blog/how-to-transfer-credits-from-another-college', '/student-experience/week-in-the-life', '/admissions/week-in-the-life'],
      ['/blog/how-to-transfer-credits-from-another-college', '/admissions/transferring', '/admissions/non-traditional'],
      ['/blog/how-to-transfer-credits-from-another-college', '/admissions/transferring', '/admissions/non-traditional'],
      ['/blog/how-to-work-from-home-tips-for-working-remotely', '/student-experience/access-wellness', '/student-experience/student-access-wellness-office'],
      ['/blog/if-you-want-to-be-a-better-leader-get-to-this-level', '/faculty/bill-davis', '/faculty/bill-davis'],
      ['/blog/introducing-military-spouse-support-leadership-club', '/student-experience/champs', '/student-experience/peer-mentoring'],
      ['/blog/introducing-military-spouse-support-leadership-club', '/blog/machele-ruiz-success-story', '/student-experience/success-stories/machele-ruiz'],
      ['/blog/is-a-cybersecurity-degree-worth-it-what-you-can-expect', '/online-degrees/courses/cyber-data-security-technology', '/catalog/course-description/cyb-cyber-data-security-technology'],
      ['/blog/is-a-masters-degree-in-education-worth-it', '/online-degrees/courses/education', '/catalog/course-description/edu-education'],
      ['/blog/is-a-masters-degree-in-education-worth-it', '/online-degrees/courses/education', '/catalog/course-description/edu-education'],
      ['/blog/is-a-masters-degree-in-education-worth-it', '/online-degrees/courses/education', '/catalog/course-description/edu-education'],
      ['/blog/is-a-masters-degree-in-education-worth-it', '/online-degrees/courses/education', '/catalog/course-description/edu-education'],
      ['/blog/is-a-masters-degree-in-health-care-administration-worth-it', '/online-degrees/courses/health-care-administration', '/catalog/course-description/hca-health-care-administration'],
      ['/blog/is-a-masters-degree-in-health-care-administration-worth-it', '/online-degrees/courses/health-care-administration', '/catalog/course-description/hca-health-care-administration'],
      ['/blog/is-a-masters-degree-in-health-care-administration-worth-it', '/online-degrees/courses/health-care-administration', '/catalog/course-description/hca-health-care-administration'],
      ['/blog/is-a-masters-degree-in-health-care-administration-worth-it', '/online-degrees/courses/health-care-administration', '/catalog/course-description/hca-health-care-administration'],
      ['/blog/is-a-masters-degree-in-health-care-administration-worth-it', '/online-degrees/courses/health-care-administration', '/catalog/course-description/hca-health-care-administration'],
      ['/blog/is-accounting-finance-the-right-field-for-you', '/online-degrees/accounting-finance', '/online-degrees/business'],
      ['/blog/is-accounting-finance-the-right-field-for-you', '/online-degrees/accounting-finance', '/online-degrees/business'],
      ['/blog/is-accounting-finance-the-right-field-for-you', '/online-degrees/careers/accounting-finance', '/online-degrees/careers/accounting-finance'],
      ['/blog/is-an-accounting-degree-worth-it', '/online-degrees/courses/accounting', '/online-degrees/careers/accounting-finance'],
      ['/blog/is-an-accounting-degree-worth-it', '/online-degrees/courses/accounting', '/online-degrees/careers/accounting-finance'],
      ['/blog/is-an-accounting-degree-worth-it', '/online-degrees/courses/accounting', '/online-degrees/careers/accounting-finance'],
      ['/blog/is-an-accounting-degree-worth-it', '/online-degrees/courses/accounting', '/online-degrees/careers/accounting-finance'],
      ['/blog/is-an-accounting-degree-worth-it', '/online-degrees/courses/business', '/online-degrees/business'],
      ['/blog/is-an-accounting-degree-worth-it', '/online-degrees/courses/business', '/online-degrees/business'],
      ['/blog/is-an-early-childhood-education-degree-worth-it', '/academics/college-of-arts-and-sciences', '/college-of-arts-and-sciences'],
      ['/blog/is-an-early-childhood-education-degree-worth-it', '/degrees/bachelors-early-childhood-education-online', '/college-of-arts-and-sciences'],
      ['/blog/is-an-early-childhood-education-degree-worth-it', '/degrees/bachelors-early-childhood-education-online', '/college-of-arts-and-sciences'],
      ['/blog/is-an-rn-to-bsn-worth-it', '/online-degrees/careers/nursing', '/catalog/course-description/nur-nursing'],
      ['/blog/is-change-good', '/faculty/bill-davis', '/about/faculty/bill-davis'],
      ['/blog/is-change-good', '/faculty/michael-reilly', '/about/faculty/michael-reilly'],
      ['/blog/is-getting-a-masters-degree-in-finance-worth-it', '/online-degrees/careers/finance', '/online-degrees/business'],
      ['/blog/is-it-worth-it-to-go-to-college-in-the-summer-pros-and-cons-to-continuing-your-studies', '/smart-track', '/smart-track'],
      ['/blog/is-it-worth-it-to-go-to-college-in-the-summer-pros-and-cons-to-continuing-your-studies', '/student-experience/access-wellness', '/student-experience/student-access-wellness-office'],
      ['/blog/is-it-worth-it-to-go-to-college-in-the-summer-pros-and-cons-to-continuing-your-studies', '/admissions/transferring/non-traditional-credit', '/admissions/transferring/non-traditional-credit'],
      ['/blog/is-it-worth-it-to-go-to-college-in-the-summer-pros-and-cons-to-continuing-your-studies', '/student-experience/champs', '/student-experience/champs'],
      ['/blog/is-it-worth-it-to-go-to-college-in-the-summer-pros-and-cons-to-continuing-your-studies', '/student-experience/career-services-support-team', '/student-experience/career-services-support-team'],
      ['/blog/is-it-worth-it-to-go-to-college-in-the-summer-pros-and-cons-to-continuing-your-studies', '/catalog/community-safety', '/catalog/student-rights-responsibilities/student-community-standards'],
      ['/blog/january-2019-faculty-of-the-month-bill-davis', '/faculty/bill-davis', '/about/faculty/bill-davis'],
      ['/blog/january-2021-faculty-of-the-month-dr-sherrie-timoll-mueller', '/about/success-pillars/support', '/about/success-pillars/support'],
      ['/blog/june-2019-faculty-of-the-month-dr-stephanie-anderson', '/online-degrees/phd-programs', '/online-degrees/doctoral/education'],
      ['/blog/june-2019-faculty-of-the-month-dr-stephanie-anderson', '/faculty/stephanie-l-anderson', '/about/faculty/stephanie-l-anderson'],
      ['/blog/june-2020-faculty-of-the-month-dr-allison-rief', '/academics/college-of-arts-and-sciences', '/college-of-arts-and-sciences'],
      ['/blog/june-2020-faculty-of-the-month-dr-allison-rief', '/faculty/allison-rief', '/about/faculty/allison-rief'],
      ['/blog/learning-and-communicating-in-organizations-5-things-i-have-learned', '/faculty/bill-davis', '/about/faculty/bill-davis'],
      ['/blog/march-2019-faculty-of-the-month-holly-ourso', '/student-experience/champs', '/student-experience/champs'],
      ['/blog/march-2019-faculty-of-the-month-holly-ourso', '/faculty/holly-ourso', '/about/faculty/holly-ourso'],
      ['/blog/march-2020-faculty-of-the-month-dr-latonya-santo', '/degrees/bachelors-nursing-online', '/online-degrees/bachelors/nursing'],
      ['/blog/march-2020-faculty-of-the-month-dr-latonya-santo', '/faculty/latonya-santo-edd-msn-rn', '/about/faculty/latonya-santo-edd-msn-rn'],
      ['/blog/mba-comparison-online-vs-traditional', '/about/success-pillars/support', '/about/why-uagc/support'],
      ['/blog/mba-comparison-online-vs-traditional', '/admissions/process', '/admissions'],
      ['/blog/mba-comparison-online-vs-traditional', '/tuition-financial-aid/education-partnerships', '/partnerships/academic'],
      ['/blog/objections-are-questions-or-concerns-and-how-you-respond-matters', '/faculty/bill-davis', '/about/faculty/bill-davis'],
      ['/blog/october-faculty-of-the-month-dr-susan-sasiadek', '/faculty/susan-sasiadek', '/faculty/susan-sasiadek'],
      ['/blog/professors-give-advice-for-a-successful-marketing-career', '/faculty/bill-davis', '/about/faculty/bill-davis'],
      ['/blog/professors-give-advice-for-a-successful-marketing-career', '/faculty/bill-davis', '/about/faculty/bill-davis'],
      ['/blog/professors-give-advice-for-a-successful-marketing-career', '/faculty/avisha-sadeghinejad', '/about/faculty/avisha-sadeghinejad'],
      ['/blog/should-i-get-a-doctorate-4-things-to-consider', '/online-degrees/phd-programs', '/online-degrees/phd-programs'],
      ['/blog/should-i-get-a-doctorate-4-things-to-consider', '/degrees/phd-in-education-online', '/online-degrees/doctoral/education'],
      ['/blog/should-i-get-a-phd-online', '/online-degrees/phd-programs', '/online-degrees/doctoral/education'],
      ['/blog/should-i-get-a-phd-online', '/online-degrees/phd/organizational-leadership', '/online-degrees/doctoral/organizational-leadership'],
      ['/blog/should-i-get-a-phd-online', '/online-degrees/phd/education', '/online-degrees/doctoral/education'],
      ['/blog/should-i-get-a-phd-online', '/online-degrees/doctoral/doctoral-research-faq', '/online-degrees/doctoral/doctoral-research-faq'],
      ['/blog/should-i-get-a-phd-online', '/online-degrees/phd-doctorate/human-services', '/online-degrees/doctoral/human-services'],
      ['/blog/six-ways-to-fulfill-your-electives', '/smart-track', '/student-experience/fast-track-graduate-degree'],
      ['/blog/six-ways-to-fulfill-your-electives', '/admissions/transferring/non-traditional-credit', '/admissions/non-traditional'],
      ['/blog/six-ways-to-fulfill-your-electives', '/admissions/transferring/non-traditional-credit', '/admissions/non-traditional'],
      ['/blog/six-ways-to-fulfill-your-electives', '/student-experience/champs', '/student-experience/peer-mentoring'],
      ['/blog/six-ways-to-fulfill-your-electives', '/online-degrees/business-administration', '/online-degrees/business'],
      ['/blog/six-ways-to-fulfill-your-electives', '/online-degrees/online-courses', '/catalog/course-description/nur-nursing'],
      ['/blog/society-for-human-resource-management-spotlight', '/degrees/masters-human-resources-management-online', '/online-degrees/masters/human-resources-management'],
      ['/blog/society-for-human-resource-management-spotlight', '/faculty/katie-thiry', '/faculty/katie-thiry'],
      ['/blog/society-for-human-resource-management-spotlight', '/degrees/bachelors-human-resources-management-online	https://uagc.prod.acquia-sites.com/online-degrees/bachelors/human-resources-management'],
      ['/blog/stay-effective-a-quick-refresher-for-managers', '/faculty/bill-davis', '/about/faculty/bill-davis'],
      ['/blog/stay-effective-a-quick-refresher-for-managers', '/faculty/maja-zelihic', '/about/faculty/maja-zelihic'],
      ['/blog/students-share-successes-graduation-goals-on-social-media', '/student-experience/week-in-the-life', '/admissions/week-in-the-life'],
      ['/blog/students-share-successes-graduation-goals-on-social-media', '/degrees/bachelors-early-childhood-education-online	https://uagc.prod.acquia-sites.com/online-degrees/bachelors/early-childhood-education'],
      ['/blog/the-society-of-professional-journalists-at-global-campus', '/degrees/bachelors-journalism-mass-communication-online', '/degrees/bachelors-journalism-mass-communication-online'],
      ['/blog/the-super-student-balancing-work-school-and-life-like-a-pro-halloween-edition', '/catalog/community-safety', '/catalog/student-rights-responsibilities/student-community-standards'],
      ['/blog/the-super-student-balancing-work-school-and-life-like-a-pro-holiday-edition', '/catalog/community-safety', '/catalog/student-rights-responsibilities/student-community-standards'],
      ['/blog/the-super-student-balancing-work-school-and-life-like-a-pro-holiday-edition', '/admissions/time-priorities-assessment', '/admissions/returning-student'],
      ['/blog/the-top-7-human-resources-management-skills-tools-and-mindsets-employers-are-looking-for', '/online-degrees/careers/human-resources-management', '/catalog/course-description/hrm-human-resources-management'],
      ['/blog/the-top-7-human-resources-management-skills-tools-and-mindsets-employers-are-looking-for', '/online-degrees/human-resources', '/online-degrees/masters/human-services'],
      ['/blog/three-ways-to-conduct-discipline-specific-research', '/degrees/bachelors-nursing-online', '/online-degrees/bachelors/nursing'],
      ['/blog/university-psychology-club-spotlight-interview-dr-stephen-brewer', '/catalog/community-safety', '/catalog/student-rights-responsibilities/student-community-standards'],
      ['/blog/what-an-award-winning-research-project-reveals-about-instructor-presence-in-the-online-classroom', '/faculty/michelle-rosser-majors', '/about/faculty/michelle-rosser-majors'],
      ['/blog/what-an-award-winning-research-project-reveals-about-instructor-presence-in-the-online-classroom', '/faculty/stephanie-l-anderson', '/about/faculty/stephanie-l-anderson'],
      ['/blog/what-an-award-winning-research-project-reveals-about-instructor-presence-in-the-online-classroom', '/faculty/sandra-rebeor', '/about/faculty/sandra-rebeor'],
      ['/blog/what-can-i-do-with-a-bachelor-of-science-in-nursing-degree', '/degrees/bachelors-nursing-online', '/online-degrees/bachelors/nursing'],
      ['/blog/what-can-i-do-with-a-bachelor-of-science-in-nursing-degree', '/degrees/online-courses/health-information-management', '/catalog/course-description/'],
      ['/blog/what-can-i-do-with-a-bachelor-of-science-in-nursing-degree', '/degrees/online-courses/nursing', '/catalog/course-description'],
      ['/blog/what-can-i-do-with-a-bachelor-of-science-in-nursing-degree', '/degrees/online-courses/nursing', '/catalog/course-description'],
      ['/blog/what-can-i-do-with-a-bachelor-of-science-in-nursing-degree', '/degrees/online-courses/health-care-administration', '/catalog/course-description'],
      ['/blog/what-can-i-do-with-a-health-care-administration-degree', '/online-degrees/courses/accounting', '/catalog/course-description/acc-accounting'],
      ['/blog/what-can-i-do-with-a-health-care-administration-degree', '/online-degrees/courses/business', '/catalog/course-description/bus-business'],
      ['/blog/what-can-i-do-with-a-health-care-administration-degree', '/online-degrees/courses/master-health-care-administration', '/catalog/course-description/mha-master-health-care-administration'],
      ['/blog/what-can-i-do-with-a-health-care-administration-degree', '/online-degrees/courses/master-health-care-administration', '/catalog/course-description/mha-master-health-care-administration'],
      ['/blog/what-can-i-do-with-a-health-care-administration-degree', '/online-degrees/courses/master-health-care-administration', '/catalog/course-description/mha-master-health-care-administration'],
      ['/blog/what-can-i-do-with-a-health-care-administration-degree', '/online-degrees/courses/master-health-care-administration', '/catalog/course-description/mha-master-health-care-administration'],
      ['/blog/what-can-i-do-with-a-health-care-administration-degree', '/online-degrees/courses/master-health-care-administration', '/catalog/course-description/mha-master-health-care-administration'],
      ['/blog/what-can-i-do-with-a-health-care-administration-degree', '/online-degrees/courses/health-care-administration', '/catalog/course-description/hca-health-care-administration'],
      ['/blog/what-can-i-do-with-a-health-care-administration-degree', '/online-degrees/courses/health-care-administration', '/catalog/course-description/hca-health-care-administration'],
      ['/blog/what-can-i-do-with-a-health-care-administration-degree', '/online-degrees/courses/health-care-administration', '/catalog/course-description/hca-health-care-administration'],
      ['/blog/what-can-i-do-with-a-masters-in-psychology', '/degrees/masters-psychology-online', '/online-degrees/masters/psychology'],
      ['/blog/what-can-i-do-with-a-masters-in-psychology', '/degrees/online-courses/psychology', '/online-degrees/masters/psychology'],
      ['/blog/what-can-i-do-with-a-masters-in-psychology', '/degrees/online-courses/psychology', '/online-degrees/masters/psychology'],
      ['/blog/what-can-i-do-with-a-masters-in-psychology', '/degrees/online-courses/psychology', '/online-degrees/masters/psychology'],
      ['/blog/what-can-i-do-with-a-masters-in-psychology', '/degrees/online-courses/psychology', '/online-degrees/masters/psychology'],
      ['/blog/what-can-i-do-with-a-masters-in-psychology', '/degrees/online-courses/psychology', '/online-degrees/masters/psychology'],
      ['/blog/what-can-i-do-with-a-masters-in-psychology', '/degrees/online-courses/psychology', '/online-degrees/masters/psychology'],
      ['/blog/what-can-i-do-with-an-mba', '/smart-track', '/student-experience/fast-track-graduate-degree'],
      ['/blog/what-can-you-do-with-a-doctor-of-psychology-degree', '/online-degrees/phd-programs', '/online-degrees/doctoral/education'],
      ['/blog/what-can-you-do-with-a-doctor-of-psychology-degree', '/online-degrees/careers/psychology', '/catalog/course-description/psy-psychology'],
      ['/blog/what-can-you-do-with-a-masters-degree-in-healthcare-administration', '/online-degrees/courses/master-health-care-administration', '/catalog/course-description/mha-master-health-care-administration'],
      ['/blog/what-can-you-do-with-a-masters-degree-in-healthcare-administration', '/online-degrees/courses/master-health-care-administration', '/catalog/course-description/mha-master-health-care-administration'],
      ['/blog/what-can-you-do-with-a-masters-degree-in-healthcare-administration', '/online-degrees/courses/master-health-care-administration', '/catalog/course-description/mha-master-health-care-administration'],
      ['/blog/what-can-you-do-with-a-masters-degree-in-healthcare-administration', '/online-degrees/courses/health-care-administration', '/catalog/course-description/hca-health-care-administration'],
      ['/blog/what-can-you-do-with-a-masters-degree-in-healthcare-administration', '/online-degrees/courses/health-care-administration', '/catalog/course-description/hca-health-care-administration'],
      ['/blog/what-can-you-do-with-a-psychology-degree', '/online-degrees/careers/psychology', '/catalog/course-description/psy-psychology'],
      ['/blog/what-can-you-do-with-an-organizational-management-degree', '/online-degrees/courses/business', '/catalog/course-description/bus-business'],
      ['/blog/what-can-you-do-with-an-organizational-management-degree', '/online-degrees/courses/management', '/online-degrees/courses/management'],
      ['/blog/what-can-you-do-with-an-organizational-management-degree', '/online-degrees/courses/organizational-management', '/catalog/course-description/omm-organizational-management'],
      ['/blog/what-can-you-do-with-an-organizational-management-degree', '/online-degrees/courses/organizational-management', '/catalog/course-description/omm-organizational-management'],
      ['/blog/what-can-you-do-with-an-organizational-management-degree', '/online-degrees/courses/organizational-management', '/catalog/course-description/omm-organizational-management'],
      ['/blog/what-doctoral-degree-is-right-for-me', '/online-degrees/phd-programs', '/online-degrees/doctoral/education'],
      ['/blog/what-doctoral-degree-is-right-for-me', '/online-degrees/phd/organizational-leadership', '/online-degrees/doctoral/organizational-leadership'],
      ['/blog/what-doctoral-degree-is-right-for-me', '/online-degrees/phd/education', '/online-degrees/phd/education'],
      ['/blog/what-doctoral-degree-is-right-for-me', '/online-degrees/phd-doctorate/human-services', '/online-degrees/doctoral/human-services'],
      ['/blog/what-does-a-business-analyst-do', '/online-degrees/courses/accounting', '/catalog/course-description/acc-accounting'],
      ['/blog/what-does-a-business-analyst-do', '/online-degrees/courses/business', '/catalog/course-description/bus-business'],
      ['/blog/what-does-a-business-analyst-do', '/online-degrees/courses/management', '/catalog/course-description/mgt-management'],
      ['/blog/what-does-a-business-analyst-do', '/online-degrees/courses/management', '/catalog/course-description/mgt-management'],
      ['/blog/what-does-a-business-analyst-do', '/online-degrees/courses/economics', '/catalog/course-description/eco-economics'],
      ['/blog/what-does-a-business-analyst-do', '/online-degrees/bachelors/business-economics', '/catalog/undergraduate-programs/areas-of-emphasis/#business-economics-emphasis'],
      ['/blog/what-does-a-business-analyst-do', '/online-degrees/courses/information-systems', '/catalog/course-description/inf-information-systems'],
      ['/blog/what-does-a-business-analyst-do', '/catalog/course-descriptions-a-d', '/catalog/course-description'],
      ['/blog/what-is-a-bsn-degree', '/online-degrees/courses/nursing', '/online-degrees/courses/nursing'],
      ['/blog/what-is-a-bsn-degree', '/online-degrees/courses/nursing', '/online-degrees/courses/nursing'],
      ['/blog/what-is-a-bsn-degree', '/online-degrees/courses/nursing', '/online-degrees/courses/nursing'],
      ['/blog/what-is-a-bsn-degree', '/online-degrees/courses/nursing', '/online-degrees/courses/nursing'],
      ['/blog/what-is-a-bsn-degree', '/online-degrees/courses/nursing', '/online-degrees/courses/nursing'],
      ['/blog/what-is-a-bsn-degree', '/admissions/rn-to-bsn-admission-requirements', '/catalog/undergraduate-programs/college-of-arts-and-sciences-undergraduate-programs-and-requirements/#bachelor-of-science-in-nursing'],
      ['/blog/what-is-a-bsn-degree', '/faculty/latonya-santo-edd-msn-rn', '/about/faculty/latonya-santo-edd-msn-rn'],
      ['/blog/what-is-a-dissertation', '/online-degrees/phd-programs', '/online-degrees/doctoral/education'],
      ['/blog/what-is-a-dissertation', '/online-degrees/phd-programs', '/online-degrees/doctoral/education'],
      ['/blog/what-is-a-dissertation', '/online-degrees/phd/education', '/online-degrees/doctoral/education'],
      ['/blog/what-is-a-doctorate-degree', '/degrees/psyd-doctorate-psychology-online', '/online-degrees/doctoral/psychology'],
      ['/blog/what-is-a-doctorate-degree', '/degrees/phd-in-education-online', '/online-degrees/doctoral/education'],
      ['/blog/what-is-a-doctorate-degree', '/degrees/phd-organizational-leadership-online', '/degrees/phd-organizational-leadership-online'],
      ['/blog/what-is-a-doctorate-degree', '/degrees/phd-organizational-leadership-online', '/online-degrees/doctoral/organizational-leadership'],
      ['/blog/what-is-a-doctorate-degree', '/degrees/phd-doctorate-human-services-online', '/online-degrees/doctoral/human-services'],
      ['/blog/what-is-a-master-of-arts-in-psychology', '/degrees/psyd-doctorate-psychology-online', '/online-degrees/doctoral/psychology'],
      ['/blog/what-is-a-master-of-arts-in-psychology', '/degrees/masters-psychology-online', '/online-degrees/masters/psychology'],
      ['/blog/what-is-a-master-of-arts-in-psychology', '/degrees/online-courses/psychology', '/catalog/course-description/'],
      ['/blog/what-is-a-master-of-arts-in-psychology', '/degrees/online-courses/psychology', '/catalog/course-description/'],
      ['/blog/what-is-a-master-of-arts-in-psychology', '/degrees/online-courses/psychology', '/catalog/course-description/'],
      ['/blog/what-is-a-master-of-arts-in-psychology', '/degrees/online-courses/psychology', '/catalog/course-description/'],
      ['/blog/what-is-a-masters-degree-in-human-resource-management', '/degrees/masters-human-resources-management-online', '/online-degrees/masters/human-resources-management'],
      ['/blog/what-is-an-ms-in-technology-management', '/online-degrees/courses/business', '/catalog/course-description/bus-business'],
      ['/blog/what-is-an-ms-in-technology-management', '/online-degrees/courses/business', '/catalog/course-description/bus-business'],
      ['/blog/what-is-an-ms-in-technology-management', '/online-degrees/courses/business', '/catalog/course-description/bus-business'],
      ['/blog/what-is-an-ms-in-technology-management', '/online-degrees/courses/technology-management', '/catalog/course-description/tmg-technology-management'],
      ['/blog/what-is-an-ms-in-technology-management', '/online-degrees/courses/technology-management', '/catalog/course-description/tmg-technology-management'],
      ['/blog/what-is-an-ms-in-technology-management', '/online-degrees/courses/technology-management', '/catalog/course-description/tmg-technology-management'],
      ['/blog/what-is-imposter-syndrome', '/student-experience/champs', '/student-experience/peer-mentoring'],
      ['/blog/what-is-imposter-syndrome', '/student-experience/academic-support-team', '/student-experience/academic-support'],
      ['/blog/what-is-information-technology', '/degrees/information-technology', '/online-degrees/information-technology'],
      ['/blog/what-is-information-technology', '/degrees/careers/information-technology', '/online-degrees/bachelors/information-technology'],
      ['/blog/what-is-information-technology', '/faculty/amjad-alkilani-phd', '/about/faculty/amjad-alkilani-phd'],
      ['/blog/what-is-special-education', '/faculty/jessi-harkins-phd', '/faculty/jessi-harkins-phd'],
      ['/blog/what-is-special-education', '/online-degrees/courses/education', '/catalog/course-description/edu-education'],
      ['/blog/what-is-special-education', '/online-degrees/courses/special-education', '/catalog/course-description/ese-education-special-ed'],
      ['/blog/what-is-special-education', '/online-degrees/courses/special-education', '/catalog/course-description/ese-education-special-ed'],
      ['/blog/what-is-special-education', '/online-degrees/courses/special-education', '/catalog/course-description/ese-education-special-ed'],
      ['/blog/what-is-special-education', '/online-degrees/courses/special-education', '/catalog/course-description/ese-education-special-ed'],
      ['/blog/what-is-special-education', '/online-degrees/courses/special-education', '/catalog/course-description/ese-education-special-ed'],
      ['/blog/what-is-special-education', '/online-degrees/courses/special-education', '/catalog/course-description/ese-education-special-ed'],
      ['/blog/what-is-the-experiential-learning-credit-workshop', '/admissions/transferring/non-traditional-credit', '/admissions/non-traditional'],
      ['/blog/what-is-the-experiential-learning-credit-workshop', '/degrees/bachelors-human-resources-management-online	https://uagc.prod.acquia-sites.com/online-degrees/bachelors/human-resources-management'],
      ['/blog/what-you-need-to-know-about-ccne-accreditation', '/degrees/bachelors-nursing-online', '/online-degrees/bachelors/nursing'],
      ['/blog/what-you-need-to-know-about-ccne-accreditation', '/degrees/bachelors-nursing-online', '/online-degrees/bachelors/nursing'],
      ['/blog/what-you-need-to-know-about-earning-your-masters-degree', '/admissions/masters-admission-requirements', '/admissions/masters'],
      ['/blog/what-you-need-to-know-about-earning-your-masters-degree', '/admissions/transferring', '/admissions/traditional'],
      ['/blog/what-you-need-to-know-about-earning-your-masters-degree', '/blog/brittany-g-brannon-success-story', '/student-experience/success-stories/avonlea-schemmer'],
      ['/blog/whats-the-difference-between-public-relations-and-marketing', '/online-degrees/courses/business', '/catalog/course-description/bus-business'],
      ['/blog/whats-the-difference-between-public-relations-and-marketing', '/online-degrees/courses/business', '/catalog/course-description/bus-business'],
      ['/blog/whats-the-difference-between-public-relations-and-marketing', '/online-degrees/courses/business', '/catalog/course-description/bus-business'],
      ['/blog/whats-the-difference-between-public-relations-and-marketing', '/online-degrees/courses/business', '/catalog/course-description/bus-business'],
      ['/blog/whats-the-difference-between-public-relations-and-marketing', '/online-degrees/courses/business', '/catalog/course-description/bus-business'],
      ['/blog/whats-the-difference-between-public-relations-and-marketing', '/online-degrees/courses/business', '/catalog/course-description/bus-business'],
      ['/blog/why-passion-matters-to-adult-learners', '/faculty/bill-davis', '/about/faculty/bill-davis'],
      ['/blog/why-you-should-join-facebook-group-now', '/degrees/bachelors-early-childhood-education-online	https://uagc.prod.acquia-sites.com/online-degrees/bachelors/early-childhood-education'],
      ['/catalog', '/catalog/general-academic-info-policies/', '/catalog/general-academic-info-policies/general-academic-policies'],
      ['/constitution/jon-stewart-edward-murrow-you', '/constitution/', '/constitution/2019-essay'],
      ['/military/admissions/community-college-transfer', '/success/academic-partnership/uma', '/partnerships/academic/uma'],
      ['/military/admissions/community-college-transfer', '/success/academic-partnership/mzeroa', '/partnerships/academic/mzeroa'],
      ['/military/admissions/community-college-transfer', '/success/academic-partnership/dallascollege', '/partnerships/academic/dallas-college'],
      ['/military/admissions/community-college-transfer', '/success/academic-partnership/maricopa/', '/partnerships/academic/maricopa-community-college'],
      ['/military/admissions/credit-for-military-training', '/admissions/transferring/non-traditional-credit', '/admissions/non-traditional'],
      ['/online-degrees', '/degree-finder', '/online-degree/find-your-degree'],
      ['/online-degrees/associates', '/degree-finder', '/online-degree/find-your-degree'],
      ['/online-degrees/bachelors', '/smart-track', '/student-experience/fast-track-graduate-degree'],
      ['/online-degrees/bachelors', '/smart-track', '/student-experience/fast-track-graduate-degree'],
      ['/online-degrees/bachelors', '/degree-finder', '/online-degree/find-your-degree'],
      ['/online-degrees/bachelors/accounting', '/admissions/bachelors-admissions-requirements', '/admissions/bachelors'],
      ['/online-degrees/bachelors/health-care-administration', '/online-degrees/healthcare-administration', '/online-degrees/health-care'],
      ['/online-degrees/bachelors/human-resources-management', '/admissions/bachelors-admissions-requirements', '/admissions/bachelors'],
      ['/online-degrees/doctoral', '/degree-finder', '/online-degree/find-your-degree'],
      ['/online-degrees/doctoral/education', '/admissions/doctoral-admission-requirements', '/admissions/doctorate'],
      ['/online-degrees/doctoral/human-services', '/online-degrees/phd/organizational-leadership', '/online-degrees/phd/organizational-leadership'],
      ['/online-degrees/doctoral/human-services', '/admissions/doctoral-admission-requirements', '/admissions/doctorate'],
      ['/online-degrees/doctoral/organizational-leadership', '/admissions/doctoral-admission-requirements', '/admissions/doctorate'],
      ['/online-degrees/masters/accounting', '/admissions/masters-admission-requirements', '/admissions/masters'],
      ['/online-degrees/masters/accounting', '/online-degrees/courses/accounting	/catalog/course-description/'],
      ['/online-degrees/masters/accounting', '/online-degrees/courses/accounting	/catalog/course-description/'],
      ['/online-degrees/masters/accounting', '/online-degrees/courses/accounting	/catalog/course-description/'],
      ['/online-degrees/masters/accounting', '/online-degrees/courses/accounting	/catalog/course-description/'],
      ['/online-degrees/masters/accounting', '/online-degrees/courses/accounting	/catalog/course-description/'],
      ['/online-degrees/masters/accounting', '/online-degrees/courses/accounting	/catalog/course-description/'],
      ['/online-degrees/masters/accounting', '/online-degrees/courses/accounting	/catalog/course-description/'],
      ['/online-degrees/masters/business-administration', '/admissions/masters-admission-requirements', '/admissions/masters'],
      ['/online-degrees/masters/criminal-justice', '/admissions/masters-admission-requirements', '/admissions/masters'],
      ['/online-degrees/masters/criminal-justice', '/degrees/bachelor-of-arts-social-science-online', '/online-degrees/bachelors/sociology'],
      ['/online-degrees/masters/early-childhood-education-leadership', '/admissions/masters-admission-requirements', '/admissions/masters'],
      ['/online-degrees/masters/education', '/admissions/masters-admission-requirements', '/admissions/masters'],
      ['/online-degrees/masters/finance', '/online-degrees/masters/finance-admissions-requirements', '/admissions/masters'],
      ['/online-degrees/masters/health-care-administration', '/admissions/masters-admission-requirements', '/admissions/masters'],
      ['/online-degrees/masters/health-informatics-analytics', '/admissions/masters-admission-requirements', '/admissions/masters'],
      ['/online-degrees/masters/human-resources-management', '/admissions/masters-admission-requirements', '/admissions/masters'],
      ['/online-degrees/masters/human-services', '/masters-admission-requirements', '/admissions/masters'],
      ['/online-degrees/masters/information-systems-management', '/admissions/masters-admission-requirements', '/admissions/masters'],
      ['/online-degrees/masters/instructional-design-technology', '/admissions/masters-admission-requirements', '/admissions/masters'],
      ['/online-degrees/masters/organizational-management', '/admissions/masters-admission-requirements', '/admissions/masters'],
      ['/online-degrees/masters/psychology', '/admissions/masters-admission-requirements', '/admissions/masters'],
      ['/online-degrees/masters/special-education', '/admissions/masters-admission-requirements', '/admissions/masters'],
      ['/online-degrees/masters/technology-management', '/admissions/mstm-admission-requirements', '/admissions/masters'],
      ['/online-degrees/phd-doctorate/psychology', '/online-degrees/phd-doctorate/human-services', '/online-degrees/doctoral/human-services'],
      ['/online-degrees/phd-doctorate/psychology', '/admissions/doctoral-admission-requirements', '/admissions/doctorate'],
      ['/student-experience/advisor-support', '/tuition-financial-aid/payment-options/financial-aid/resources/', '/tuition-financial-aid/resources'],
      ['/student-experience/fast-track-graduate-degree', '/student-experience/success-storie/christina-bowie', '/student-experience/success-storie/christina-bowie'],
      ['/student-experience/fast-track-graduate-degree', '/blog/cameron-lee-fields-success-story', '/student-experience/success-stories/cameron-lee-fields'],
      ['/student-experience/honor-societies/alpha-sigma-lambda', '/student-experience/honor-societies/alpha-sigma-lambda-past-inductees', '/student-experience/honor-societies/alpha-sigma-lambda-past-inductees'],
      ['/student-experience/honor-societies/delta-alpha-pi', '/student-experience/honor-societies/delta-alpha-pi-past-inductees', '/student-experience/honor-societies/delta-alpha-pi'],
      ['/student-experience/honor-societies/golden-key', '/student-experience/honor-societies/golden-key-past-inductees', '/student-experience/honor-societies/golden-key'],
      ['/student-experience/honor-societies/phi-theta-kappa', '/student-experience/honor-societies/phi-theta-kappa-past-inductees', '/student-experience/honor-societies/phi-theta-kappa-past-inductees'],
      ['/student-experience/honor-societies/salute-veterans', '/online-learning-experience/student-support/honor-societies/salute-past-inductees', '/student-experience/honor-societies/salute-veterans'],
      ['/student-experience/honor-societies/sigma-beta-delta', '/student-experience/honor-societies/sigma-beta-delta-past-inductees', '/student-experience/honor-societies/sigma-beta-delta-past-inductees'],
      ['/student-experience/honor-societies/sigma-nu-tau', '/student-experience/honor-societies/sigma-nu-tau-past-inductees', '/student-experience/honor-societies/sigma-nu-tau'],
      ['/student-experience/honor-societies/tau-upsilon-alpha', '/student-experience/honor-societies/tau-upsilon-alpha-past-inductees', '/student-experience/honor-societies/tau-upsilon-alpha-past-inductees'],
      ['/student-experience/office-student-affairs', '/student-experience/champs', '/student-experience/peer-mentoring'],
      ['/student-experience/peer-mentoring', '/blog/machele-ruiz-success-story', '/student-experience/success-stories/machele-ruiz'],
      ['/student-experience/registrar-support', '/admissions/transferring', '/admissions/traditional'],
      ['/student-experience/rights-responsiblilities', '/catalog/student-rights-and-responsibilities', '/student-experience/rights-responsiblilities'],
      ['/student-experience/student-access-wellness-office', '/student-experience/community-safety-support', '/student-experience'],
      ['/student-experience/student-resources', '/student-experience/graduation', '/student-experience/graduation'],
      ['/student-experience/student-support-services', '/student-experience/access-wellness', '/student-experience/student-access-wellness-office'],
      ['/student-experience/success-stories/avonlea-schemmer', '/student-experience/champs', '/student-experience/peer-mentoring'],
      ['/student-experience/success-stories/avonlea-schemmer', '/online-degrees/phd-programs', '/online-degrees/doctoral/education'],
      ['/student-experience/success-stories/cameron-lee-fields', '/smart-track', '/student-experience/fast-track-graduate-degree'],
      ['/student-experience/success-stories/cameron-lee-fields', '/academics/honors-program', '/academics/honors-program'],
      ['/student-experience/success-stories/cara-nickels', '/online-degrees/courses/education', '/catalog/course-description/edu-education'],
      ['/student-experience/success-stories/cary-elder', '/tuition-financial-aid/education-partnerships/alpla', '/tuition-financial-aid/education-partnerships'],
      ['/student-experience/success-stories/cary-elder', '/degrees/online-courses/human-resources-management	/catalog/course-description/'],
      ['/student-experience/success-stories/cheli-vasquez', '/online-degrees/courses/education	/catalog/course-description'],
      ['/student-experience/success-stories/cheli-vasquez', '/degrees/bachelors-education-studies-online	https://uagc.prod.acquia-sites.com/online-degrees/bachelors/education-studies'],
      ['/student-experience/success-stories/cheryl-brown', '/smart-track', '/student-experience/fast-track-graduate-degree'],
      ['/student-experience/success-stories/chris-lorenz-marcelo', '/degrees/online-courses/organizational-management', '/degrees/online-courses/organizational-management'],
      ['/student-experience/success-stories/christina-bowie', '/smart-track', '/student-experience/fast-track-graduate-degree'],
      ['/student-experience/success-stories/cristi-hall', '/degrees/online-courses/psychology	/catalog/course-description'],
      ['/student-experience/success-stories/cristi-hall', '/degrees/online-courses/psychology	/catalog/course-description'],
      ['/student-experience/success-stories/cristi-hall', '/degrees/online-courses/psychology	/catalog/course-description'],
      ['/student-experience/success-stories/daniel-ossewaarde', '/academics/honors-program', '/academics/honors-program'],
      ['/student-experience/success-stories/daniel-ossewaarde', '/online-degrees/careers/business-information-systems', '/online-degrees/business'],
      ['/student-experience/success-stories/emily-jarvis', '/student-experience/champs', '/student-experience/peer-mentoring'],
      ['/student-experience/success-stories/emily-jarvis', '/faculty/leah-westerman', '/about/faculty/leah-westerman'],
      ['/student-experience/success-stories/evelyn-vedasto', '/degrees/masters-psychology-online', '/online-degrees/masters/psychology'],
      ['/student-experience/success-stories/general-irvin-barrett-ii', '/online-degrees/phd/education', '/online-degrees/doctoral/education'],
      ['/student-experience/success-stories/general-irvin-barrett-ii', '/blog/avonlea-schemmer-success-story', '/student-experience/success-stories/avonlea-schemmer'],
      ['/student-experience/success-stories/jessica-castro', '/student-experience/champs', '/student-experience/peer-mentoring'],
      ['/student-experience/success-stories/jimmy-edwards', '/student-experience/champs', '/student-experience/peer-mentoring'],
      ['/student-experience/success-stories/john-hawk', '/online-degrees/phd/organizational-leadership', '/online-degrees/doctoral/organizational-leadership'],
      ['/student-experience/success-stories/john-hawk', '/online-degrees/phd/organizational-leadership', '/online-degrees/doctoral/organizational-leadership'],
      ['/student-experience/success-stories/john-hawk', '/online-degrees/courses/management', '/online-degrees/courses/management'],
      ['/student-experience/success-stories/john-hawk', '/online-degrees/courses/organizational-management', '/catalog/course-description/omm-organizational-management'],
      ['/student-experience/success-stories/john-hawk', '/online-degrees/courses/psychology', '/catalog/course-description/psy-psychology'],
      ['/student-experience/success-stories/karrie-newby', '/faculty/timothy-rice	https://www.uagc.edu/about/faculty/timothy-rice'],
      ['/student-experience/success-stories/laura-belter', '/student-experience/champs', '/student-experience/peer-mentoring'],
      ['/student-experience/success-stories/laura-belter', '/student-experience/academic-support-team', '/about/faculty/timothy-rice'],
      ['/student-experience/success-stories/machele-ruiz', '/student-experience/champs', '/student-experience/peer-mentoring'],
      ['/student-experience/success-stories/machele-ruiz', '/student-experience/career-services-support-team', '/student-experience/career-services-support'],
      ['/student-experience/success-stories/machele-ruiz', '/degrees/masters-organizational-management-online', '/online-degrees/masters/organizational-management'],
      ['/student-experience/success-stories/matthew-hughes', '/tuition-financial-aid/education-partnerships/alpla', '/tuition-financial-aid/education-partnerships/alpla'],
      ['/student-experience/success-stories/monica-hubert', '/degrees/online-courses/psychology', '/degrees/online-courses/psychology'],
      ['/student-experience/success-stories/renata-c-franklin', '/student-experience/access-wellness', '/student-experience/access-wellness'],
      ['/student-experience/success-stories/renata-falls-jefferson', '/tuition-financial-aid/education-partnerships', '/tuition-financial-aid/education-partnerships'],
      ['/student-experience/success-stories/rob-pulver-jr', '/online-degrees/courses/health-care-administration', '/online-degrees/courses/health-care-administration'],
      ['/student-experience/success-stories/shantay-marsh-thompson', '/student-experience/access-wellness', '/student-experience/access-wellness'],
      ['/student-experience/success-stories/shantay-marsh-thompson', '/online-degrees/courses/master-health-care-administration', '/online-degrees/courses/master-health-care-administration'],
      ['/student-experience/success-stories/shantay-marsh-thompson', '/online-degrees/courses/master-health-care-administration', '/online-degrees/courses/master-health-care-administration'],
      ['/student-experience/success-stories/shantay-marsh-thompson', '/online-degrees/courses/master-health-care-administration', '/online-degrees/courses/master-health-care-administration'],
      ['/student-experience/success-stories/shantay-marsh-thompson', '/degrees/bachelors-health-care-administration-online', '/degrees/bachelors-health-care-administration-online'],
      ['/student-experience/success-stories/sumiko-anahy-keil', '/degrees/bachelors-journalism-mass-communication-online', '/degrees/bachelors-journalism-mass-communication-online'],
      ['/student-experience/success-stories/tiffany-jacobs', '/degrees/online-courses/business', '/degrees/online-courses/business'],
      ['/student-experience/success-stories/tiffany-jacobs', '/degrees/online-courses/business', '/degrees/online-courses/business'],
      ['/student-experience/success-stories/tiffany-m-mcrae', '/student-experience/champs', '/student-experience/peer-mentoring'],
      ['/student-experience/success-stories/tiffany-m-mcrae', '/tuition-financial-aid/education-partnerships/smud', '/tuition-financial-aid/education-partnerships/smud'],
      ['/student-experience/success-stories/tiffany-m-mcrae', '/tuition-financial-aid/working-adults', '/tuition-financial-aid/working-adults'],
      ['/student-experience/success-stories/timothy-gallagher', '/academics/honors-program', '/academics/honors-program'],
      ['/student-experience/success-stories/toni-t-dodge', '/online-degrees/courses/master-health-care-administration', '/online-degrees/courses/master-health-care-administration'],
      ['/student-experience/success-stories/toni-t-dodge', '/degrees/masters-health-care-administration-online', '/degrees/masters-health-care-administration-online'],
      ['/student-experience/success-stories/tyler-barnett', '/degrees/bachelors-organizational-management-online', '/degrees/bachelors-organizational-management-online'],
      ['/student-experience/success-stories/victoria-mccune', '/admissions/transferring', '/admissions/transferring'],
      ['/student-experience/success-stories/weston-b-warr', '/degrees/online-courses/business', '/degrees/online-courses/business'],
      ['/student-experience/success-stories/weston-b-warr', '/degrees/online-courses/business', '/degrees/online-courses/business'],
      ['/student-experience/success-stories/weston-b-warr', '/degrees/online-courses/economics', '/degrees/online-courses/economics'],
      ['/student-experience/success-stories/weston-b-warr', '/degrees/online-courses/communications', '/degrees/online-courses/communications'],
      ['/tuition-financial-aid', '/tuition-financial-aid/scholarships-grants', '/tuition-financial-aid/scholarships-grants'],
      ['/tuition-financial-aid', '/tuition-financial-aid/education-partnerships', '/tuition-financial-aid/education-partnerships'],
      ['/tuition-financial-aid/grants', '/tuition-financial-aid/scholarships-grants', '/tuition-financial-aid/scholarships-grants'],
      ['/tuition-financial-aid/grants', '/tuition-financial-aid/education-partnerships/brighthorizons', '/tuition-financial-aid/education-partnerships'],
      ['/tuition-financial-aid/grants', '/tuition-financial-aid/education-partnerships', '/tuition-financial-aid/education-partnerships'],
      ['/tuition-financial-aid/grants', '/tuition-financial-aid/grants/government-full-tuition', '/tuition-financial-aid/grants/government-full-tuition'],
      ['/tuition-financial-aid/grants', '/admissions/transferring/non-traditional-credit', '/admissions/non-traditional'],
      ['/tuition-financial-aid/grants', '/tuition-financial-aid/grants/degrees-complete', '/tuition-financial-aid/grants/degrees-complete']
    ];

    return $urls;
  }

}
