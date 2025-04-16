<?php

	// Handler file to move lead to lfs_integration project
	// Note that this is need to be conditional because Facebook can't communicate with our interal dev/qa stacks

	// Set this to a dev server that can communicate with Facebook (i.e. Heroku)
	if ($_SERVER['HTTP_HOST'] == 'rocky-journey-3429.herokuapp.com') {
		$postData = $_POST;
		error_log(print_r($postData, true));
		$curl = curl_init();
		curl_setopt_array ($curl, array(
			CURLOPT_URL => 'http://ashfordprod.prod.acquia-sites.com/leadhandler.php',
			CURLOPT_RETURNTRANSFER => 1,
			CURLOPT_POST => 1,
			CURLOPT_POSTFIELDS => $postData,                                                                    
		)); 

		$response = curl_exec($curl);

	    if ($response === false) {
	        error_log(print_r("Error Number:".curl_errno($curl), true));
	        error_log(print_r($response, true));
	    }

		error_log(print_r($response, true));
		curl_close($curl);

	} else {
		echo 'error';
//		require_once('LeadIntakeReverseProxy.php');
	}

?>