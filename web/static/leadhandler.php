<?php
$ch = curl_init();
$originalRequest = http_build_query($_POST);
$requestBody = $originalRequest;
// secureendpoint here v
$proxyEndPoint = "https://secureservices.bpiedu.com/leadflow/api/leads/queued";
$header = array();
//$header[] = 'Accept: application/json';
$header[] = 'Content-Type: text/plain';
$header[] = 'Authorization: Basic apiKey=C7B70AFD-A87C-4C44-901D-DE319A31CE37';
curl_setopt($ch, CURLOPT_HTTPHEADER, $header);
curl_setopt($ch, CURLOPT_URL, $proxyEndPoint);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
curl_setopt($ch, CURLOPT_POST, 1);
curl_setopt($ch, CURLOPT_POSTFIELDS, $requestBody);
$result= curl_exec($ch);

if(curl_errno($ch) == 0){
   $leadObj = json_decode($result,TRUE);
    if($leadObj['Result'] === 1 || strpos($leadObj['response'],'qualified') !== false){
        http_response_code(200);
        echo $result;
        die();
    }
}

curl_close($ch);
