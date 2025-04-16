<?php

// Error states
// If we used a framework, this would be a lot easier.
function unauthorized()
{
  header("HTTP/1.1 401 Unauthorized");
  header("WWW-Authenticate: Bearer realm=\"lfstester\"");
  exit;
}

function invalidRequest()
{
  header("HTTP/1.1 401 Unauthorized");
  header("WWW-Authenticate: Bearer realm=\"lfstester\", error=\"invalid_request\", error_description=\"The request is missing a required parameter, includes an unsupported parameter or parameter value, repeats the same parameter, uses more than one method for including an access token, or is otherwise malformed.\"");
  exit;
}

function invalidtoken()
{
  header("HTTP/1.1 401 Unauthorized");
  header("WWW-Authenticate: Bearer realm=\"lfstester\", error=\"invalid_token\", error_description=\"The access token provided is expired, revoked, malformed, or invalid for other reasons.\"");
  exit;
}

function invalidMethod()
{
  header("HTTP/1.1 405 Method Not Allowed");
  header("Allow: GET");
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
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') invalidMethod();
    // Setup lfsteser
    $ch = curl_init();
    $originalRequest = http_build_query($_GET);
    $proxyEndPoint = "https://secureservices.bpiedu.com/leadflow/api/leadReports?" . $originalRequest;
    curl_setopt($ch, CURLOPT_URL, $proxyEndPoint);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
    // Submit the lead test
    $result= curl_exec($ch);
    // Check the result
    if(curl_errno($ch) == 0){
       $leadObj = json_decode($result,TRUE);
       header('Content-Type: application/json');
       echo $result;
    } else {
      curl_close($ch);
      badGateway();
    }
    curl_close($ch);

} else {
  unauthorized();
}

exit;
