<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-TD4RZ4');</script>

<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-TD4RZ4"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>


<?php
 function getUrlParam($param) {
  $ret = '';
  if (isset($_GET[$param])) {
   $ret = filter_var($_GET[$param], FILTER_SANITIZE_STRING);
  }
  return $ret;
 }

 function buildUrl() {
  $data = array(
   'URL'      => getUrlParam('URL'),
   'URLID'    => getUrlParam('URLID'),
   'Campaign' => getUrlParam('Campaign'),
   'step'     => getUrlParam('step'),
   'cid'      => getUrlParam('cid'),
   'OBMID'    => getUrlParam('OBMID'),
   'TID'      => getUrlParam('TID')
  );
  return http_build_query($data);
 }


 function callAjax() {
  echo '<script src="https://ajax.googleapis.com/ajax/libs/jquery/1.12.4/jquery.min.js"></script> <div id="unsub-wrap"><div id="unsubscribe"><p>Are you sure you want to unsubscribe from the University of Arizona Global Campus email campaigns?</p><a href="http://crmurltrk.bpiedu.com/TransmitTracker/UnSubscribeRedirect.html?'.$_SERVER['QUERY_STRING'].'">Yes, please unsubscribe me.</a><p><a href="http://www.ashford.edu" target="_self">No, I would not like to unsubscribe.</a></p></div><div id="success" style="width: 100%; text-align:center; display: none;"><p>Your email has been unsubscribed from this mailing list successfully. Thank you.</p></div><div id="failure" style="width: 100%; text-align:center; display: none;"><p>An error occured during unsubscribe. Contact your administrator.</p></div></div>';
 }

 if (getUrlParam('ed') != NULL) {
  callAjax();       
 } else {
  echo '<h1>Unsubscribe</h1><p>Are you sure you want to unsubscribe from the University of Arizona Global Campus email campaigns?</p><a href="http://talurltrk.bridgepointeducation.com/urltrack/obmtracking.asp?' . buildUrl() . '">Yes, please unsubscribe me.</a></p><p><a href="http://www.ashford.edu" target="_self">No, I would not like to unsubscribe.</a></p>';
 }
?>

