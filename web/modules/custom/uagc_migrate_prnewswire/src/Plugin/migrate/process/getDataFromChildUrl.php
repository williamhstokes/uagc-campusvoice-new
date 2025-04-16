<?php
//This took entirely too long to figure out.  Also, Glenn is still the prettiest.


namespace Drupal\uagc_migrate_prnewswire\Plugin\migrate\process;

use Drupal\migrate\ProcessPluginBase;
use Drupal\migrate\MigrateException;
use Drupal\migrate\MigrateExecutableInterface;
use Drupal\migrate\Row;
use Drupal\Core\Cache\CacheBackendInterface;



/**
 * This plugin checks if a dataset has been retrieved for a child url. If it has, it provides the child value.
 * If not, it retrieves the child url and then retrievs the child value from that dataset.
 *
 *
 * @MigrateProcessPlugin(
 *   id = "get_data_from_child_url"
 * )
 *
 */
class getDataFromChildUrl extends ProcessPluginBase {


  /**
   * Takes an array of two elements consisting of PRNewsWire Release Id and Field.
   * Retrieves the child url via the ID and then grabs the field from that collection.
   * Caches after first call to id so we can avoid 2398472983743 calls per import.
   * Valid data example:
   * source:
   *  - id
   *  - constants/thing
   *  - '@supplied_variable'
   *
   * {@inheritdoc}
   */
  public function transform($value, MigrateExecutableInterface $migrate_executable, Row $row, $destination_property) {

    if (!is_array($value)) {
      throw new MigrateException(sprintf('Value passed to transform is not an array. Please provide an array.', $destination_property));
    }

    //Set up the id and the field name.
    $id = $value[0];
    $fieldName = $value[1];

    //Let's try to use the cache first.
    $data = \Drupal::cache()->get('newswire_id_'.$id, 'cache');

    //CACHE?
    if ($data === false) {

      //Nope, grab the data.
      $url = 'https://uagc.mediaroom.com/api/newsfeed_releases/get.php?id='.$id.'&format=json';

      $data = json_decode(self::doCurl($url));

      //Set a new cache variable to store it so we aren't running api calls for every field.
      \Drupal::cache()->set('newswire_id_'.$id, $data, -1);

    } else {
      //We retrieved it from the cache properly, so let's use it!
      $data = $data->data;
    }


    //Do we have the field?
    if (isset($data->$fieldName) === false) {
      //Nope it's blank.  UGH.
      return '';
    }

    //Kick it on back to what you know.
    return $data->$fieldName;
  }


  //Pretty standard curl call.
  //Go and grab a url.  If it bombs, return an empty json object so it plays nice with the caller.
  //We're masking errors here because if one call fails, we still want the rest of the import to run.
  private function doCurl($url) {
    $curl = curl_init($url);
    curl_setopt($curl, CURLOPT_RETURNTRANSFER, true);
    $curl_response = curl_exec($curl);
    if ($curl_response === false) {
        $info = curl_getinfo($curl);
        curl_close($curl);
        return '{}';
    }
    curl_close($curl);
    return $curl_response;
  }


}
