const frameTimes = [3500, 250, 500, 100, 100, 100, 500, 250];
let frames = [];
let i = 0;

function loop()
{
  setTimeout(() => {
    i = (i + 1) % frameTimes.length;

    // Show the current propic frame
    document.getElementById("propic").img = frames[i];
    document.getElementById("propic").src = frames[i].src;

    loop();
  }, frameTimes[i]);
}

function preloadImages()
{
  for (let j = 0; j < frameTimes.length; j++) {
    const img = new Image();
    img.src = `/static/images/propic/frame_${j}.png`;
    frames.push(img);
  }
}

function start()
{
  preloadImages();
  loop();
}

window.onload = start;