document.querySelectorAll('.diary-video video').forEach(video => {
  video.addEventListener('error', () => {
    video.closest('.diary-video').querySelector('.video-error').hidden = false;
  });
  video.querySelector('source').addEventListener('error', () => {
    video.closest('.diary-video').querySelector('.video-error').hidden = false;
  });
  video.addEventListener('play', () => {
    document.querySelectorAll('video').forEach(other => {
      if (other !== video) other.pause();
    });
  });
});
