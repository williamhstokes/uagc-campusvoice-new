<?php

namespace Drupal\uagc_module\EventSubscriber;

use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpKernel\Event\ResponseEvent;
use Symfony\Component\HttpKernel\KernelEvents;
use Symfony\Component\HttpFoundation\Response;


class ModifyHtmlSubscriber implements EventSubscriberInterface
{
    public static function getSubscribedEvents()
    {
        return [
            KernelEvents::RESPONSE => ['modifyHtml', -10],
        ];
    }

    public function modifyHtml(ResponseEvent $event)
    {
        $response = $event->getResponse();
        $content = $response->getContent();
        $id = \Drupal::request()->query->get('sid');
        $webform_submission_storage = \Drupal::entityTypeManager()->getStorage('webform_submission');
        if (isset($id) && !empty($id) && $submission = $webform_submission_storage->load($id)) {
            $data = $submission->getData();
            if (!empty($data['portal_activation_link'])) {
                if ($response instanceof Response && strpos($response->headers->get('Content-Type'), 'text/html') !== false) {
                    $content = preg_replace('/https:\/\/apply\.uagc\.edu\//', $data['portal_activation_link'], $content);
                    $response->setContent($content);
                }
            } else {
                if (!empty($data['emailaddress']) && !empty($data['lastname'])) {
                    $combinedString = $data['emailaddress'] . '|' . $data['lastname'];
                    $submissionId = base64_encode($combinedString);
                    $targetUrl = "https://admission.uagc.edu/";
                    // $targetUrl = $baseUrl . "?submissionid=" . urlencode($submissionId);
                    if ($response instanceof Response && strpos($response->headers->get('Content-Type'), 'text/html') !== false) {
                        $content = preg_replace('/https:\/\/apply\.uagc\.edu\//', $targetUrl, $content);
                        $response->setContent($content);
                    }
                }
            }
        }
    }
}
