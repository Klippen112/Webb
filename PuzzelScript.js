let words = "This is a test string for draggable text elements in a web page";
let wordArray = words.split(' ');

let currentDrag = null, offsetX = 0, offsetY = 0;

const container = document.getElementById('Container');
container.style.display = "block";
const containerWidth = container.offsetWidth;
const containerHeight = container.offsetHeight;

for (let i = 0; i < wordArray.length; i++) {
  const Jig = document.createElement("div");
  Jig.textContent = wordArray[i];
  Jig.className = "Jig";
  Jig.style.position = 'absolute';
  Jig.style.width = 'fit-content';
  Jig.style.height = 'fit-content';
  Jig.dataset.indices = JSON.stringify([i]); // Store original index for merging logic
  
  // Generate random position inside container
  const maxLeft = containerWidth - 100; // 100px is the element width
  const maxTop = containerHeight - 40;  // 40px is the element height
  Jig.style.left = Math.floor(Math.random() * maxLeft) + "px";
  Jig.style.top = Math.floor(Math.random() * maxTop) + "px";

  Jig.addEventListener('mousedown', function(e) {
    currentDrag = Jig;
    offsetX = e.clientX - Jig.offsetLeft;
    offsetY = e.clientY - Jig.offsetTop;
  });

  container.appendChild(Jig);
}

document.addEventListener('mousemove', function(e) {
  if (currentDrag) {
    currentDrag.style.left = (e.clientX - offsetX) + 'px';
    currentDrag.style.top = (e.clientY - offsetY) + 'px';
  }
});

function areSequential(indicesA, indicesB, rectA, rectB) {
  const maxA = Math.max(...indicesA);
  const minA = Math.min(...indicesA);
  const maxB = Math.max(...indicesB);
  const minB = Math.min(...indicesB);
  const horizontalTolerance = 4; // pixels
  const verticalTolerance = 4; // pixels

  // Check side placement with horizontal tolerance
  const sideCheck = (
    (maxA + 1 === minB && Math.abs(rectA.right - rectB.left) < horizontalTolerance) ||
    (maxB + 1 === minA && Math.abs(rectB.right - rectA.left) < horizontalTolerance)
  );

  // Check vertical alignment with tolerance
  const centerY_A = rectA.top + rectA.height / 2;
  const centerY_B = rectB.top + rectB.height / 2;
  const verticalAlign = Math.abs(centerY_A - centerY_B) < verticalTolerance;

  return sideCheck && verticalAlign;
}

// On drag end:
document.addEventListener('mouseup', function() {
  if (currentDrag) {
    document.querySelectorAll('.Jig').forEach(otherJig => {
      if (otherJig === currentDrag) return;
      const rect1 = currentDrag.getBoundingClientRect();
      const rect2 = otherJig.getBoundingClientRect();
      const indicesA = JSON.parse(currentDrag.dataset.indices);
      const indicesB = JSON.parse(otherJig.dataset.indices);

      if (areSequential(indicesA, indicesB, rect1, rect2)) {
      // proceed with merge
        const mergedIndices = [...new Set([...indicesA, ...indicesB])].sort((a,b)=>a-b);
        const mergedText = mergedIndices.map(i => wordArray[i]).join(' ');
        const mergedJig = document.createElement('div');
        mergedJig.className = 'Jig';
        if (rect1.left < rect2.left) {
          mergedJig.style.left = rect1.left - 11 + 'px';
        } else {
          mergedJig.style.left = rect2.left - 11 + 'px';
        }
        mergedJig.style.top = rect1.top - 9 + 'px';
        mergedJig.style.position = 'absolute';
        mergedJig.style.width = 'fit-content';
        mergedJig.style.height = 'fit-content';
        mergedJig.textContent = mergedText;
        

        mergedJig.dataset.indices = JSON.stringify(mergedIndices);

        // Allow new merged piece to continue being draggable
        mergedJig.addEventListener('mousedown', function(e) {
          currentDrag = mergedJig;
          offsetX = e.clientX - mergedJig.offsetLeft;
          offsetY = e.clientY - mergedJig.offsetTop;
        });

        // Replace the old two
        container.removeChild(currentDrag);
        container.removeChild(otherJig);
        container.appendChild(mergedJig);
      } else return;

    });
    currentDrag = null;
  }
});