function playAudio() {
    var playButton = document.querySelector('.content-meta__media-link-listen')
    var audio = document.querySelector('.content-meta__audio');
    playButton.style.display = "none";
    audio.style.display = "block";
    audio.play()
}