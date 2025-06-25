<?php

$sites = [];

$sitesDomainsMap = [
  'default' => [
    'uagc.docksal.site',
    'uagc2.docksal.site',
    'uagc.docksal',
    'uagc2.docksal',
    'uagc2dev.prod.acquia-sites.com',
    'uagc2stg.prod.acquia-sites.com',
    'uagc2.prod.acquia-sites.com',
    'uagc.edu',
  ],
  'china' => [
    'china.uagc.docksal.site',
    'china.uagc2.docksal.site',
    'china.uagc2.docksal',
    'china-dev.uagc.edu',
    'china-stg.uagc.edu',
    'china-prod.uagc.edu',
    'china.uagc.edu',
    'dev-uagc-portal.pantheonsite.io',        
  ],
  'journalism' => [
    'journalism.uagc.docksal.site',
    'journalism.uagc2.docksal.site',
    'journalism.uagc2.docksal',
    'journalism-dev.uagc.edu',
    'journalism-stg.uagc.edu',
    'journalism-prod.uagc.edu',
    'journalism.uagc.edu',
    'dev.globalcampusvoice.com',
    'stg.globalcampusvoice.com',
    'globalcampusvoice.com',
    'dev-global-campus-voice-portal.pantheonsite.io',
    'dev-uagc-campusvoice-new.pantheonsite.io',
    'test-uagc-campusvoice-new.pantheonsite.io',
    'live-uagc-campusvoice-new.pantheonsite.io'
  ],
];

foreach ($sitesDomainsMap as $site => $domains) {
  foreach ($domains as $domain) {
    $sites[$domain] = $site;
  }
}
