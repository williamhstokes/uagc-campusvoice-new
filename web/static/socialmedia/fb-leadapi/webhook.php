<?php
/* 
Webhook / Callback file to handle incoming data from Facebook
Will also handle passing data to the LFS proxy 
*/

// Verify with Facebook that this webhook file really exists...
if (isset($_REQUEST['hub_verify_token']) && $_REQUEST['hub_verify_token'] === 'ashford1918') {
  echo $_REQUEST['hub_challenge'];
  exit;
}

$inputJSON = file_get_contents('php://input');
$input = json_decode($inputJSON, true);
// error_log(print_r($input, true)); // die;

if (!empty($input)) {
	$fbArray = $input['entry'];

	foreach ($fbArray as $data) {
		$changes = $data['changes'];
		foreach ($changes as $change) {
			$postData = array();
			$postData['affiliateid'] = $change['value']['form_name'];
			// Step 1: Traverse through changes array and grab needed data
			$field_data = json_decode(json_encode($change['value']['field_data']));
			foreach ($field_data as $fd) {
				$postData[$fd->name] = $fd->values[0];
			}

			$postData['refererurl'] = 'www.facebook.com';
			$postData['sourceid'] = 'C98D74';
			$postData['revisionID'] = 'ASHFB.020116';
			$postData['clientdocumentid'] = '261';

			$postData = array_change_key_case($postData, CASE_LOWER);

			// Step 2: Send Lead Data to handler
			$curl = curl_init();
			curl_setopt_array ($curl, array(
				CURLOPT_URL => 'https://' . $_SERVER['HTTP_HOST'] . '/fb-leadapi/lwlhandler.php',
				CURLOPT_RETURNTRANSFER => 1,
				CURLOPT_POST => 1,
				CURLOPT_POSTFIELDS => $postData,    
				CURLOPT_SSL_VERIFYPEER => false,                                                                  
			)); 
	 
			$response = curl_exec($curl);

		    if ($response === false) {
		        error_log(print_r("Error Number:".curl_errno($curl), true));
		        error_log(print_r($response, true));
		    }

			error_log(print_r($response, true));
			print($response);

			curl_close($curl);
		}
	}
}


