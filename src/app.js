const root = document.body;
const toast = document.querySelector('#toast');
const barChart = document.querySelector('#barChart');
const chartMode = document.querySelector('#chartMode');
const pauseButton = document.querySelector('#pauseLive');
const planModal = document.querySelector('#planModal');
const trainingDays = document.querySelector('#trainingDays');
const trainingDaysValue = document.querySelector('#trainingDaysValue');

const chartData = {
  strength: [72, 84, 58, 91, 76, 88, 64],
  cardio: [48, 68, 74, 60, 86, 92, 79],
  mobility: [62, 54, 69, 78, 66, 81, 90],
};

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
let liveEnabled = true;
let workoutActive = false;
let calories = 642;
let hydration = 2.4;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 2600);
}

function setActiveButton(containerSelector, button) {
  document.querySelectorAll(`${containerSelector} button`).forEach((option) => option.classList.remove('active'));
  button.classList.add('active');
}

function renderChart(mode = chartMode.value) {
  barChart.innerHTML = chartData[mode]
    .map((value, index) => `
      <div class="bar" title="${days[index]} ${mode}: ${value}%">
        <span style="height:${value}%"></span>
        ${days[index]}
      </div>
    `)
    .join('');
}

function updateRings() {
  const caloriesPercent = Math.min(98, Math.round((calories / 780) * 100));
  const workoutPercent = workoutActive ? 76 : 61;
  const recoveryPercent = Number(document.querySelector('#recovery').textContent);

  document.querySelector('.ring.calories').style.setProperty('--value', `${caloriesPercent}%`);
  document.querySelector('.ring.workouts').style.setProperty('--value', `${workoutPercent}%`);
  document.querySelector('.ring.recovery').style.setProperty('--value', `${recoveryPercent}%`);
  document.querySelector('#caloriesRing').textContent = `${caloriesPercent}%`;
  document.querySelector('#workoutsRing').textContent = `${workoutPercent}%`;
  document.querySelector('#recoveryRing').textContent = `${recoveryPercent}%`;
}

function tickLiveMetrics() {
  if (!liveEnabled) return;

  const heartRate = workoutActive
    ? 104 + Math.round(Math.random() * 22)
    : 68 + Math.round(Math.random() * 12);
  const recovery = Math.max(72, Math.min(96, Number(document.querySelector('#recovery').textContent) + (Math.random() > 0.55 ? 1 : -1)));

  calories += workoutActive ? 9 + Math.round(Math.random() * 8) : Math.round(Math.random() * 3);
  hydration = Math.min(3, hydration + (Math.random() > 0.66 ? 0.1 : 0));

  document.querySelector('#heartRate').textContent = heartRate;
  document.querySelector('#heartRateTrend').textContent = workoutActive ? 'Live workout intensity' : '+3 from warmup';
  document.querySelector('#calories').textContent = calories;
  document.querySelector('#recovery').textContent = recovery;
  document.querySelector('#hydration').textContent = hydration.toFixed(1);
  document.querySelector('#todayScore').textContent = Math.round((recovery + Math.min(100, calories / 8) + 84) / 3);
  updateRings();
}

function updateCoachNote() {
  const activeFeatures = [...document.querySelectorAll('.feature-toggle.active')].map((feature) => feature.dataset.feature);
  const note = activeFeatures.length
    ? `${activeFeatures.join(', ')} enabled. PulsePro is personalizing your dashboard recommendations in real time.`
    : 'All premium modules are off. Enable at least one feature to restore smart coaching.';
  document.querySelector('#coachNote').textContent = note;
}

document.querySelector('#themeOptions').addEventListener('click', (event) => {
  const button = event.target.closest('[data-theme-option]');
  if (!button) return;
  root.dataset.theme = button.dataset.themeOption;
  setActiveButton('#themeOptions', button);
  showToast(`${button.textContent.trim()} color theme applied.`);
});

document.querySelector('#backgroundOptions').addEventListener('click', (event) => {
  const button = event.target.closest('[data-background-option]');
  if (!button) return;
  root.dataset.background = button.dataset.backgroundOption;
  setActiveButton('#backgroundOptions', button);
  showToast(`${button.textContent.trim()} background selected.`);
});

document.querySelector('#featureList').addEventListener('click', (event) => {
  const button = event.target.closest('.feature-toggle');
  if (!button) return;
  button.classList.toggle('active');
  button.querySelector('span').textContent = button.classList.contains('active') ? 'On' : 'Off';
  updateCoachNote();
});

chartMode.addEventListener('change', () => {
  renderChart();
  showToast(`${chartMode.options[chartMode.selectedIndex].text} analytics loaded.`);
});

pauseButton.addEventListener('click', () => {
  liveEnabled = !liveEnabled;
  pauseButton.textContent = liveEnabled ? 'Pause live' : 'Resume live';
  showToast(liveEnabled ? 'Live biometric stream resumed.' : 'Live biometric stream paused.');
});

document.querySelector('#startWorkout').addEventListener('click', () => {
  workoutActive = !workoutActive;
  document.querySelector('#startWorkout').textContent = workoutActive ? 'End workout' : 'Start workout';
  document.querySelector('#sessionTitle').textContent = workoutActive ? 'Workout in progress' : 'Upper Strength Sculpt';
  showToast(workoutActive ? 'Workout started. Live intensity is now tracking.' : 'Workout complete. Progress saved.');
  tickLiveMetrics();
});

document.querySelector('#logMeal').addEventListener('click', () => {
  const proteinTarget = document.querySelector('#proteinTarget');
  proteinTarget.textContent = Math.max(0, Number(proteinTarget.textContent) - 18);
  showToast('Meal logged: protein target updated.');
});

document.querySelector('#openPlan').addEventListener('click', () => planModal.showModal());
trainingDays.addEventListener('input', () => {
  trainingDaysValue.textContent = trainingDays.value;
});

document.querySelector('#generatePlan').addEventListener('click', (event) => {
  event.preventDefault();
  const goal = document.querySelector('#goalSelect').value;
  document.querySelector('#sessionTitle').textContent = `${goal} premium block`;
  document.querySelector('#exerciseList').innerHTML = `
    <li><span>01</span> Smart warmup · 10 min</li>
    <li><span>02</span> ${goal} main circuit · ${trainingDays.value} rounds</li>
    <li><span>03</span> Recovery cooldown · HRV guided</li>
  `;
  document.querySelector('#streakDays').textContent = Number(document.querySelector('#streakDays').textContent) + 1;
  planModal.close();
  showToast(`${goal} plan generated for ${trainingDays.value} days per week.`);
});

renderChart();
updateRings();
window.setInterval(tickLiveMetrics, 2200);
