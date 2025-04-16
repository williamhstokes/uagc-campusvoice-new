<?php

namespace Drupal\uagc_module\EventSubscriber;

use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpKernel\Event\ResponseEvent;
use Symfony\Component\HttpKernel\KernelEvents;

/**
 * Event subscriber.
 */
class PermissionsPolicies implements EventSubscriberInterface {

  /**
   * Triggering event.
   */
  public static function getSubscribedEvents() {
    $events[KernelEvents::RESPONSE] = ['onRespond'];
    return $events;
  }

  /**
   * This method is called when the kernel.response is dispatched.
   *
   * @param \Symfony\Component\HttpKernel\Event\ResponseEvent $event
   *   The dispatched event.
   */
  public function onRespond(ResponseEvent $event) {
    $response = $event->getResponse();
    $response->headers->set('Referrer-Policy', 'no-referrer-when-downgrade');
  }

}
