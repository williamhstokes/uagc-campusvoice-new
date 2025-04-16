<?php
	// Integration test to test FB webhook file
	// Test Case: Invalid characters for required fields

	$leadDate = date("mdY_His");
	$degreeID = 1373;
	$firstName = 'fbLeadAPItest_firstName_' . $leadDate;
	$lastName = 'fbLeadAPItest_lastNameName_' . $leadDate;
	$emailAddress = 'noATsymbol' . $leadDate . '_ashford.edu';
	$stateCode = 'FakeState1234';
	$phoneNumber = '800eatpies';

	$input = array(
		'entry' => array(
			'0' => array(
				'changes' => array(
					'0' => array(
						'value' => array(
							'form_name' => 'Ashford Form 1',
							'field_data' => array(
								'0' => array(
									'name' => 'clientdegreeid',
									'values' => array(
										'0' => $degreeID
									)
								),
								'1' => array(
									'name' => 'firstname',
									'values' => array(
										'0' => $firstName
									)
								),
								'2' => array(
									'name' => 'lastname',
									'values' => array(
										'0' => $lastName
									)
								),
								'3' => array(
									'name' => 'statecode',
									'values' => array(
										'0' => $stateCode
									)
								),
								'4' => array(
									'name' => 'emailaddress',
									'values' => array(
										'0' => $emailAddress
									)
								),
								'5' => array(
									'name' => 'phonenumber',
									'values' => array(
										'0' => $phoneNumber
									)
								)
							)
						)
					)
				)
			)
		)
	);

	$input_string = json_encode($input);

	$curl = curl_init();
	curl_setopt_array ($curl, array(
		CURLOPT_URL => 'https://' . $_SERVER['HTTP_HOST'] . '/fb-leadapi/webhook.php',
		CURLOPT_RETURNTRANSFER => 1,
		CURLOPT_POST => 1,
		CURLOPT_POSTFIELDS => $input_string,
		CURLOPT_HTTPHEADER, array(                                                                          
		    'Content-Type: application/json',                                                                                
		    'Content-Length: ' . strlen($input_string)
	    ),
	    CURLOPT_SSL_VERIFYPEER => false,                                                              
	));                                                                                                                
                                                                                                                     
	$result = curl_exec($curl);

	echo $result . "<br><br>" . $input_string;
	curl_close($curl);