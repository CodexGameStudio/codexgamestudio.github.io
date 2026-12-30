const idea = document.querySelector('#concept');
const shuffle = document.querySelector('#idea');
const button = document.querySelector('#copyPrompt');
const statusText = document.querySelector('#status');
const manual = document.querySelector('#manual');
const samples = [
  idea.value,
  "Run an overnight mountain rescue station. Dispatch teams using a paper map and broken radio calls. Crews remember the risks you asked them to take.",
  "Make a tiny 2D platformer where a frog can jump between reflections in puddles. I want a rainy city, hand-drawn art and one-button controls.",
  "Build a turn-based village on the back of a wandering giant. Each step changes the terrain, so I have to plan where to grow food and store water.",
  "I want a first-person mystery on an abandoned space station. Let me rewind the last ten seconds of any room to discover clues."
];
let index = 0;
let draft = '';
function reset() {
  statusText.textContent = 'Includes your idea';
  manual.hidden = true;
}
idea.addEventListener('input', reset);
shuffle.addEventListener('click', () => {
  if (!samples.includes(idea.value) && idea.value.trim()) draft = idea.value;
  index = (index + 1) % samples.length;
  idea.value = samples[index];
  reset();
  if (draft) {
    const restore = document.createElement('button');
    restore.textContent = 'Restore my idea';
    restore.className = 'restore';
    restore.addEventListener('click', () => {
      idea.value = draft;
      draft = '';
      reset();
      idea.focus();
    });
    statusText.replaceChildren(restore);
  }
  idea.focus();
});
button.addEventListener('click', async () => {
  if (!idea.value.trim()) {
    statusText.textContent = 'Add your game idea first.';
    idea.focus();
    return;
  }
  const prompt = '$new-game\n\n' + document.querySelector('#instructions').textContent
    + '\n\nMy game idea\n' + idea.value.trim();
  try {
    await navigator.clipboard.writeText(prompt);
    manual.hidden = true;
    statusText.textContent = 'Copied! Paste into Codex.';
  } catch {
    manual.value = prompt;
    manual.hidden = false;
    manual.focus();
    manual.select();
    statusText.textContent = 'Select and copy below.';
  }
});
