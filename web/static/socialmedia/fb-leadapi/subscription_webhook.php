<?php
    // cURL to specify the webhook to the FB app
    // Note that this can be done through the FB app itself (look in the 'Webhooks' section)
 
    $curl = curl_init();
    curl_setopt_array($curl, array(
        CURLOPT_RETURNTRANSFER => 1,
        CURLOPT_URL => 'https://graph.facebook.com/v2.5/728067833992657/subscriptions',
        CURLOPT_POST => 1,
        CURLOPT_POSTFIELDS => array(
            'access_token' => '728067833992657%7CTyoWRr0ltD1ySuWePY4g4h5I4Ko',
            'fields' => 'leadgen',
            'callback_url' => 'https://rocky-journey-3429.herokuapp.com/webhook.php',
            'object' => 'page',
            'verify_token' => 'abc123'
        )
    ));

    $response = curl_exec($curl);
    print($response);

    if($response === false){
        echo "Error Number:".curl_errno($curl)."<br>";
        echo "Error String:".curl_error($curl);
    }
 
    curl_close($curl);
 
?>
 