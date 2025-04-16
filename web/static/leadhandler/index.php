<?php

// Error states
// If we used a framework, this would be a lot easier.
function unauthorized()
{
  header("HTTP/1.1 401 Unauthorized");
  header("WWW-Authenticate: Bearer realm=\"leadhandler\"");
  exit;
}

function invalidRequest()
{
  header("HTTP/1.1 401 Unauthorized");
  header("WWW-Authenticate: Bearer realm=\"leadhandler\", error=\"invalid_request\", error_description=\"The request is missing a required parameter, includes an unsupported parameter or parameter value, repeats the same parameter, uses more than one method for including an access token, or is otherwise malformed.\"");
  exit;
}

function invalidtoken()
{
  header("HTTP/1.1 401 Unauthorized");
  header("WWW-Authenticate: Bearer realm=\"leadhandler\", error=\"invalid_token\", error_description=\"The access token provided is expired, revoked, malformed, or invalid for other reasons.\"");
  exit;
}

function invalidMethod()
{
  header("HTTP/1.1 405 Method Not Allowed");
  header("Allow: POST");
  exit;
}

function badGateway()
{
  header("HTTP/1.1 502 Bad Gateway");
  exit;
}

if (isset($_SERVER['HTTP_AUTHORIZATION'])) {

  list($authType, $authValue) = explode(" ", $_SERVER['HTTP_AUTHORIZATION']);

  // hardcode our API keys here... (not great, but best we got)
  // These are simple UUID4s
  require_once 'apiKeys.php';

  // bail out if not what we expected
  if (
    empty($authType) ||
    $authType != "Bearer" ||
    empty($authValue)
    ) invalidRequest();

    // Does the api key exist?
    if (!in_array($authValue, $apiKeys)) invalidtoken();
    // some extra error checking
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') invalidMethod();

    // Setup leadhandler
    $ch = curl_init();
    $originalRequest = http_build_query($_POST);
    $requestBody = $originalRequest;
    $proxyEndPoint = "https://secureservices.bpiedu.com/leadflow/api/leads/queued";
    $header = array();
    $header[] = 'Content-Type: text/plain';
    $header[] = 'Authorization: Basic apiKey=C7B70AFD-A87C-4C44-901D-DE319A31CE37';
    curl_setopt($ch, CURLOPT_HTTPHEADER, $header);
    curl_setopt($ch, CURLOPT_URL, $proxyEndPoint);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
    curl_setopt($ch, CURLOPT_POST, 1);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $requestBody);
    // Submit the lead
    $result= curl_exec($ch);
    // Check the result
    if(curl_errno($ch) == 0){
       $leadObj = json_decode($result,TRUE);
        if(
          $leadObj['Result'] === 1 ||
          strpos($leadObj['response'],'qualified') !== false
        ){
            echo $result;
        }
    } else {
      curl_close($ch);
      badGateway();
    }
    curl_close($ch);

} else {
  unauthorized();
}

exit;
