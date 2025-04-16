<?php
// Error states
// If we used a framework, this would be a lot easier.
function unauthorized()
{
  header("HTTP/1.1 401 Unauthorized");
  header("WWW-Authenticate: Basic realm=\"lfstester\"");
  exit;
}

function invalidMethod()
{
  header("HTTP/1.1 405 Method Not Allowed");
  header("Allow: GET, POST");
  exit;
}

if (!isset($_SERVER['PHP_AUTH_USER']) || ($_SERVER['PHP_AUTH_USER'] != 'ashford') && $_SERVER['PHP_AUTH_PW'] != 'ashford') {
  unauthorized();
}

if ($_SERVER['REQUEST_METHOD'] == 'GET' || $_SERVER['REQUEST_METHOD'] == 'POST') {

} else {
  invalidMethod();
}

$email = null;

if ($_SERVER['REQUEST_METHOD'] == 'POST') {

  if (isset($_POST['email'])) {
    $email = $_POST['email'];


    $ch = curl_init();
    $proxyEndPoint = "https://www.uagc.edu/static/lfstesterapi/index.php?email=" . $email;
    $header = array();
    $header[] = 'Authorization: Bearer d9b2ff88-cdc1-4e45-943d-c70f78705bdc';
    curl_setopt($ch, CURLOPT_HTTPHEADER, $header);
    curl_setopt($ch, CURLOPT_URL, $proxyEndPoint);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
    // Submit the lead test
    $result= curl_exec($ch);
    // Check the result
    if(curl_errno($ch) == 0){
      $leadObj = json_decode($result);
    } else {
      curl_close($ch);
    }
    curl_close($ch);

  } else {
    die();
  }
}

function checkUTM($report)
{
  if (!empty($report->utm_Campaign)) {
    return true;
  }
  if (!empty($report->utm_Content)) {
    return true;
  }
  if (!empty($report->utm_Medium)) {
    return true;
  }
  if (!empty($report->utm_Source)) {
    return true;
  }
  if (!empty($report->utm_Term)) {
    return true;
  }
  return false;
}

?>

<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
  <meta charset="utf-8">
  <title>LFS Looker Upper</title>
<link href="https://stackpath.bootstrapcdn.com/bootswatch/4.3.1/darkly/bootstrap.min.css" rel="stylesheet" integrity="sha384-w+8Gqjk9Cuo6XH9HKHG5t5I1VR4YBNdPt/29vwgfZR485eoEJZ8rJRbm3TR32P6k" crossorigin="anonymous">
  <link rel="stylesheet" type="text/css" href="https://cdn.datatables.net/v/bs4/jszip-2.5.0/dt-1.10.18/b-1.5.6/b-colvis-1.5.6/b-html5-1.5.6/b-print-1.5.6/cr-1.5.0/r-2.2.2/rg-1.1.0/rr-1.2.4/sc-2.0.0/sl-1.3.0/datatables.min.css"/>
  <link rel="stylesheet" href="https://use.fontawesome.com/releases/v5.8.1/css/all.css" integrity="sha384-50oBUHEmvpQ+1lW4y57PTFmhCaXp0ML5d60M1M7uH2+nqUivzIebhndOJK28anvf" crossorigin="anonymous">
</head>
<body>
  <nav class="navbar navbar-expand-lg navbar-dark bg-primary">
    <a class="navbar-brand" href="#">LFS Looker Upper</a>
    <button class="navbar-toggler" type="button" data-toggle="collapse" data-target="#navbarColor01" aria-controls="navbarColor01" aria-expanded="false" aria-label="Toggle navigation" data-_extension-text-contrast="">
      <span class="navbar-toggler-icon"></span>
    </button>

    <div class="collapse navbar-collapse" id="navbarColor01">
      <ul class="navbar-nav mr-auto">
      </ul>
    </div>
  </nav>
  <main id="app" role="main" class="container">

    <div class="text-center mt-5 mb-5">
      <h1 class="display-4">LFS Looker Upper</h1>
      <p class="lead">Looks up LFS lead submissions using the LFS API. </p>
    </div>

    <div class="container">
      <div class="row">
        <div class="col-sm-12">
          <form class="" action="" method="post">
            <div class="form-group">
              <label for="email">Lead Email Address</label>
              <div class="input-group">
                <input type="email" name=email class="form-control form-control-lg" id="email" aria-describedby="emailHelp" placeholder="Enter email" pattern="^[a-zA-Z0-9_.+-]+@(?:(?:[a-zA-Z0-9-]+\.)?[a-zA-Z]+\.)?(noblestudios)\.com$" required>
                <div class="input-group-append">
                  <button class="btn btn-primary" type="submit">Submit</button>
                </div>
              </div>

              <small id="emailHelp" class="form-text text-muted">Must be from @noblestudios.com. The proper testing format is {State}-{Intrest}-{Degree}-<a href="https://www.unixtimestamp.com/" target="_blank">{Unix time samp}</a>@noblestudios.com</small>

            </div>
          </form>
        </div>
      </div>
    </div>
    <div class="container mt-5 mb-5">
      <?php if (isset($leadObj) && $leadObj->status != 'Success'): ?>
        <div class="row">
          <div class="col-sm-12">
            <div class="alert alert-danger" role="alert">
              Something went wrong.
            </div>
          </div>
        </div>
      <?php endif; ?>

      <?php if (isset($leadObj)): ?>
        <div class="row">
          <div class="col-sm-12">
            <table id="reports" class="table table-striped" data-order='[[ 0, "desc" ]]'>
              <thead>
                <tr>
                  <th scope="col">created</th>
                  <th scope="col">Email</th>
                  <th scope="col">Status</th>
                  <th scope="col">Program</th>
                  <th scope="col">UTM</th>
                  <th scope="col">More Information</th>
                </tr>
              </thead>
              <tbody>
                <?php foreach ($leadObj->leadReports as $report): ?>
                  <tr>
                    <th scope="row"><?= $report->createdAt ?></th>
                    <td><?= $report->email ?></td>
                    <td><?= $report->leadStatus ?></td>
                    <td><?= $report->program ?></td>
                    <td><?= checkUTM($report)? 'Yes' : 'no' ?></td>
                    <td class="text-center"><button class="btn btn-secondary" type="button" data-toggle="modal" data-target="#more-<?= $report->leadGuid ?>" ><i class="fas fa-info"></i></button></td>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </div>
      </div>
    <?php endif; ?>

  </div>

</main><!-- /.container -->
<?php if (isset($leadObj)): ?>
<?php foreach ($leadObj->leadReports as $report): ?>
  <!-- Modal -->
<div class="modal fade" id="more-<?= $report->leadGuid ?>" tabindex="-1" role="dialog" aria-labelledby="more-label-<?= $report->leadGuid ?>" aria-hidden="true">
  <div class="modal-dialog" role="document">
    <div class="modal-content">
      <div class="modal-header">
        <h5 class="modal-title" id="more-label-<?= $report->leadGuid ?>">More Information</h5>
        <button type="button" class="close" data-dismiss="modal" aria-label="Close">
          <span aria-hidden="true">&times;</span>
        </button>
      </div>
      <div class="modal-body">
        <ul class="list-group list-group-flush">
          <li class="list-group-item"><Strong>created At</strong>: <?= $report->createdAt ?></li>
          <li class="list-group-item"><Strong>Email</strong>: <?= $report->email ?></li>
          <li class="list-group-item"><Strong>First Name</strong>: <?= $report->firstName ?></li>
          <li class="list-group-item"><Strong>Last Name</strong>: <?= $report->lastName ?></li>
          <li class="list-group-item"><Strong>GUID</strong>: <?= $report->leadGuid ?></li>
          <li class="list-group-item"><Strong>Status</strong>: <?= $report->leadStatus ?></li>
          <li class="list-group-item"><Strong>Message</strong>: <?= $report->message ?></li>
          <li class="list-group-item"><Strong>Program</strong>: <?= $report->program ?></li>
          <li class="list-group-item"><Strong>utm_Campaign</strong>: <?= $report->utm_Campaign ?></li>
          <li class="list-group-item"><Strong>utm_Content</strong>: <?= $report->utm_Content ?></li>
          <li class="list-group-item"><Strong>utm_Medium</strong>: <?= $report->utm_Medium ?></li>
          <li class="list-group-item"><Strong>utm_Source</strong>: <?= $report->utm_Source ?></li>
          <li class="list-group-item"><Strong>utm_Term</strong>: <?= $report->utm_Term ?></li>
        </ul>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-dismiss="modal">Close</button>
      </div>
    </div>
  </div>
</div>
<?php endforeach; ?>
<?php endif; ?>

<script src="https://code.jquery.com/jquery-3.3.1.slim.min.js" integrity="sha384-q8i/X+965DzO0rT7abK41JStQIAqVgRVzpbzo5smXKp4YfRvH+8abtTE1Pi6jizo" crossorigin="anonymous"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/popper.js/1.14.7/umd/popper.min.js" integrity="sha384-UO2eT0CpHqdSJQ6hJty5KVphtPhzWj9WO1clHTMGa3JDZwrnQq4sF86dIHNDz0W1" crossorigin="anonymous"></script>
<script src="https://stackpath.bootstrapcdn.com/bootstrap/4.3.1/js/bootstrap.min.js" integrity="sha384-JjSmVgyd0p3pXB1rRibZUAYoIIy6OrQ6VrjIEaFf/nJGzIxFDsf4x0xIM+B07jRM" crossorigin="anonymous"></script>
<script type="text/javascript" src="https://cdn.datatables.net/v/bs4/jszip-2.5.0/dt-1.10.18/b-1.5.6/b-colvis-1.5.6/b-html5-1.5.6/b-print-1.5.6/cr-1.5.0/r-2.2.2/rg-1.1.0/rr-1.2.4/sc-2.0.0/sl-1.3.0/datatables.min.js"></script>
<script type="text/javascript">
$(document).ready( function () {
  $('#reports').DataTable();
} );
</script>
</html>

</body>
</html>
