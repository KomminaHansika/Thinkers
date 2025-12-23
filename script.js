(() => {
  const bloomInput = document.getElementById('bloomInput');
  const mInput = document.getElementById('mInput');
  const kInput = document.getElementById('kInput');
  const startBtn = document.getElementById('startBtn');
  const stepBtn = document.getElementById('stepBtn');

  const arrayContainer = document.getElementById('arrayContainer');
  const lowPointerLabel = document.getElementById('lowPointerLabel');
  const midPointerLabel = document.getElementById('midPointerLabel');
  const highPointerLabel = document.getElementById('highPointerLabel');
  const finalAnswer = document.getElementById('finalAnswer');

  let bloomDay = [];
  let m = 0;
  let k = 0;

  let low, high, mid;
  let answer = -1;
  let running = false;

  function reset() {
    arrayContainer.innerHTML = '';
    finalAnswer.textContent = '';
    lowPointerLabel.textContent = 'Low';
    midPointerLabel.textContent = 'Mid';
    highPointerLabel.textContent = 'High';
    answer = -1;
    running = false;
    low = undefined;
    high = undefined;
    mid = undefined;
    stepBtn.disabled = true;
  }

  function renderArray(currentDay) {
    arrayContainer.innerHTML = '';

    for (let i = 0; i < bloomDay.length; i++) {
      const item = document.createElement('div');
      item.classList.add('array-item');
      item.textContent = bloomDay[i];
      if (bloomDay[i] <= currentDay) {
        item.classList.add('bloomed');
      } else {
        item.classList.add('not-bloomed');
      }
      arrayContainer.appendChild(item);
    }
  }

  // Find index of array element that exactly matches the day value
  function findExactIndex(day) {
    return bloomDay.indexOf(day);
  }

  function updatePointers(lowVal, midVal, highVal) {
    const items = arrayContainer.children;

    // Clear previous pointer classes/arrows
    for (let i = 0; i < items.length; i++) {
      items[i].classList.remove('low', 'mid', 'high');
      const arrow = items[i].querySelector('.pointer-arrow');
      if (arrow) arrow.remove();
    }

    function addArrow(dayVal, pointerClass) {
      if (dayVal === undefined || dayVal === null) return;
      const idx = findExactIndex(dayVal);
      if (idx === -1) return; // no exact match, no arrow

      items[idx].classList.add(pointerClass);
      const arrow = document.createElement('div');
      arrow.className = `pointer-arrow ${pointerClass}`;
      arrow.textContent = '▲';
      items[idx].appendChild(arrow);
    }

    addArrow(lowVal, 'low');
    addArrow(midVal, 'mid');
    addArrow(highVal, 'high');

    // Update pointer labels with day values only
    lowPointerLabel.textContent = `Low (${lowVal !== undefined ? lowVal : '-'})`;
    midPointerLabel.textContent = `Mid (${midVal !== undefined ? midVal : '-'})`;
    highPointerLabel.textContent = `High (${highVal !== undefined ? highVal : '-'})`;
  }

  function markBouquets(day) {
    const items = arrayContainer.children;
    for (let i = 0; i < items.length; i++) {
      items[i].classList.remove('bouquet-boundary');
    }

    let bouquets = 0;
    let flowersCount = 0;

    for (let i = 0; i < bloomDay.length; i++) {
      if (bloomDay[i] <= day) {
        flowersCount++;
        if (flowersCount === k) {
          bouquets++;
          items[i].classList.add('bouquet-boundary');
          flowersCount = 0;
          if (bouquets >= m) break;
        }
      } else {
        flowersCount = 0;
      }
    }
  }

  function canMakeBouquets(day) {
    let bouquets = 0;
    let flowersCount = 0;

    for (let i = 0; i < bloomDay.length; i++) {
      if (bloomDay[i] <= day) {
        flowersCount++;
        if (flowersCount === k) {
          bouquets++;
          flowersCount = 0;
          if (bouquets >= m) return true;
        }
      } else {
        flowersCount = 0;
      }
    }
    return false;
  }

  function initBinarySearch() {
    low = Math.min(...bloomDay);
    high = Math.max(...bloomDay);
    mid = null;
    answer = -1;
  }

  function binarySearchStep() {
    if (low > high) {
      running = false;
      stepBtn.disabled = true;

      if (answer === -1) {
        finalAnswer.style.color = '#dc3545';
        finalAnswer.textContent = 'It is not possible to make the required bouquets.';
        renderArray(Math.max(...bloomDay));
        updatePointers(undefined, undefined, undefined);
      } else {
        finalAnswer.style.color = '#28a745';
        finalAnswer.textContent = `Minimum number of days to make ${m} bouquets: ${answer}`;
        renderArray(answer);
        markBouquets(answer);
        updatePointers(undefined, answer, undefined);
      }
      return;
    }

    mid = Math.floor((low + high) / 2);

    renderArray(mid);
    markBouquets(mid);

    updatePointers(low, mid, high);

    if (canMakeBouquets(mid)) {
      answer = mid;
      high = mid - 1;
    } else {
      low = mid + 1;
    }
  }

  startBtn.addEventListener('click', () => {
    reset();

    const bloomStr = bloomInput.value.trim();
    if (!bloomStr) {
      alert('Please enter bloomDay array.');
      return;
    }
    bloomDay = bloomStr.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n));
    if (bloomDay.length === 0) {
      alert('Invalid bloomDay array.');
      return;
    }
    m = parseInt(mInput.value);
    k = parseInt(kInput.value);
    if (isNaN(m) || m < 1) {
      alert('M must be a positive integer.');
      return;
    }
    if (isNaN(k) || k < 1) {
      alert('K must be a positive integer.');
      return;
    }
    if (m * k > bloomDay.length) {
      alert('Impossible to make bouquets: m * k is greater than total flowers.');
      return;
    }

    finalAnswer.textContent = '';
    initBinarySearch();
    running = true;
    stepBtn.disabled = false;

    // Initial render with low day
    renderArray(low);
    markBouquets(low);
    updatePointers(low, undefined, high);
  });

  stepBtn.addEventListener('click', () => {
    if (running) {
      binarySearchStep();
    }
  });
})();
