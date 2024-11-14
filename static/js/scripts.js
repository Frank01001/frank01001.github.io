const frameTimes = [3500, 250, 500, 100, 100, 100, 500, 250];
let i = 0;

function loop() {
    setTimeout(() => {
      // Hide all propic frames
      for (let j = 0; j < frameTimes.length; j++) {
        document.getElementById(`propic-${j}`).hidden = true;
      }

      i = (i + 1) % frameTimes.length;

      // Show the current propic frame
      document.getElementById(`propic-${i}`).hidden = false;

      loop();
    }, frameTimes[i]);
}

window.onload = loop;