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


} else {
  unauthorized();
}

exit;
