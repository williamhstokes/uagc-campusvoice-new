<?php declare(strict_types = 1);

namespace Drupal\uagc_import_program_date\Form;

use DateTime;
use DateTimeZone;
use Drupal\file\Entity\File;
use Drupal\Core\Form\FormBase;
use PhpOffice\PhpSpreadsheet\IOFactory;
use Drupal\Core\Datetime\DrupalDateTime;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\File\FileSystemInterface;


/**
 * Provides a Uagc import program date form.
 */
final class ImportForm extends FormBase {

  /**
   * {@inheritdoc}
   */
  public function getFormId(): string {
    return 'uagc_import_program_date_import';
  }

  /**
   * {@inheritdoc}
   */
  public function buildForm(array $form, FormStateInterface $form_state): array {

    $form['import_id'] = [
      '#type' => 'textfield',
      '#title' => $this->t('Google Spreadsheets ID'),
      '#default_value' => '18Ts-gyvobm_KxJcotvgxPh_XfB9rVOMivhBb_cLP9Kw',
      '#maxlength' => '254',
      '#description' => $this->t('Eg. 18Ts-gyvobm_KxJcotvgxPh_XfB9rVOMivhBb_cLP9Kw'),
    ];

    $form['file_upload_details_file'] = [
      '#markup' => t('<b> or Sync with File</b>'),
    ];

    $validators = [
      'file_validate_extensions' => ['xlsx', 'xls'],
    ];
    $form['import_file'] = [
      '#type' => 'managed_file',
      '#name' => 'import_file',
      '#title' => t('File *'),
      '#size' => 20,
      '#description' => t('xlsx and xls format only'),
      '#upload_validators' => $validators,
      '#upload_location' => 'private://import_file/',
    ];

    $form['actions'] = [
      '#type' => 'actions',
      'submit' => [
        '#type' => 'submit',
        '#value' => $this->t('Sync'),
      ],
    ];

    return $form;
  }

  /**
   * {@inheritdoc}
   */
  public function validateForm(array &$form, FormStateInterface $form_state): void {
    if ($form_state->getValue('import_file') == NULL && empty($form_state->getValue('import_id'))) {
      $form_state->setErrorByName('import_file', $this->t('Select a File or enter Google Spreadsheets ID.'));
    }
    // if ($form_state->getValue('import_file') == NULL) {
    //   $form_state->setErrorByName('import_file', $this->t('Select a File.'));
    // }
  }

  /**
   * {@inheritdoc}
   */
  public function submitForm(array &$form, FormStateInterface $form_state): void {
    $path = \Drupal::service('file_system')->realpath('private://import_file/');
    \Drupal::service('file_system')->prepareDirectory($path, FileSystemInterface::CREATE_DIRECTORY | FileSystemInterface::MODIFY_PERMISSIONS);
    if ($form_state->getValue('import_file') != NULL) {
      $form_file = $form_state->getValue('import_file', 0);
      if (isset($form_file[0]) && !empty($form_file[0])) {
        $file = File::load($form_file[0]);
        $file->setPermanent();
        $file->save();
        $this->syncData($file->uri->value);
      }
    }
    if (!empty($form_state->getValue('import_id'))) {
      $externalFile = 'https://docs.google.com/spreadsheets/d/' . $form_state->getValue('import_id') . '/export?format=xlsx&id=' . $form_state->getValue('import_id');
      $file = \Drupal::service('file_system')->saveData('', 'private://import_file/sync_google.xlsx', FileSystemInterface::EXISTS_REPLACE);
      /** @var GuzzleHttp\Psr\Response $response */
      $response = \Drupal::httpClient()->get($externalFile, ['sink' => $file]);
      if ($response->getStatusCode() == 200) {
        $this->syncData($file);
      }
      else {
        $form_state->setRebuild();
        $form_state->setErrorByName('import_id', $this->t('Not able to sync data from Google Spreadsheets.'));
        return;
      }
    }
    \Drupal::messenger()->addMessage(t('The data has been successfully synchronized.'));
  }

  public function syncData($uri) {
    $reader = IOFactory::createReader("Xlsx");
    $filePath = \Drupal::service('file_system')->realpath($uri);
    $spreadsheet = $reader->load($filePath);
    $activeWorksheet = $spreadsheet->getActiveSheet();


    $rows = $activeWorksheet->toArray();
    $batch = [
      'title' => t('Updating Program Start Dates...'),
      'operations' => [],
      'finished' => '\Drupal\uagc_import_program_date\Form\ImportForm::batchFinishedCallback',
    ];
    $chunk = [];
    $i = 0;
    foreach ($rows as $key => $row) {
      if ($key == 0 || empty($row[0])) {
        continue;
      }
      $nodeId = 0;
      $date = [];
      foreach($row as $index => $cell) {
        if ($index == 0) {
          $nodeId = $cell;
        }
        if ($index >= 3 && !empty($cell)) {
          $date[] = $cell;
        }
      };
      $chunk[$i][] = [$nodeId, $date];
      if (count($chunk[$i])%5 == 0) {
       $i++;
      }
    }
    foreach($chunk as $arg) {
      $batch['operations'][] = ['\Drupal\uagc_import_program_date\Form\ImportForm::updateDate', [$arg]];
    }
    batch_set($batch);
  }

  public static function updateDate($arg, &$context) {
    foreach($arg as $res) {

      $node = \Drupal::entityTypeManager()->getStorage('node')->load($res[0]);

      if ($node) {
        $node->set('field_program_start', []);
        foreach($res[1] as $dateStr) {
          if(empty($dateStr)){
            continue;
          }
          $userTimezone = new DateTimeZone(date_default_timezone_get());

          $time = new DateTime($dateStr, $userTimezone);
          $dateValue = DrupalDateTime::createFromDateTime($time);
          $dateValue->setTimezone(new DateTimeZone('UTC'));
          $node->field_program_start->appendItem($dateValue->format("Y-m-d\TH:i:s"));
        }
        $node->save();
      }
      $context['message'] = '';
      $context['results'][] = $res[0];
    }
  }

  public static function batchFinishedCallback($success, $results, $operations) {
    if ($success) {
      $message = \Drupal::translation()->formatPlural(
        count($results),
        'One node processed.', '@count nodes processed.'
      );
    }
    else {
      $message = t('Finished with an error.');
    }
    \Drupal::messenger()->addMessage($message);
  }

}
