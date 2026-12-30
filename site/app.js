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

// Keep the copyable message visible. No project path or concept leaves the page.
const options = {
  "Interview": {
    "Guided": "Ask a few questions at a time and offer a handoff by question 10.",
    "Quick": "Ask at most three key questions, then propose all remaining decisions.",
    "Let AI cook": "I delegate the remaining design decisions. Go straight to a proposed plan."
  },
  "Engine": {
    "Help me choose": "Recommend an engine for the full game.",
    "Unity": "My preferred engine is Unity.",
    "Godot": "My preferred engine is Godot.",
    "Unreal Engine": "My preferred engine is Unreal Engine.",
    "Web": "My preferred engine is Web.",
    "Other": "My preferred engine is Other."
  },
  "Team": {
    "One chat": "Keep implementation in one chat without delegation.",
    "Specialists as needed": "Propose specialists only for independent work with a clear payoff.",
    "Departments": "Propose persistent departments, ownership and permissions for review."
  },
  "First goal": {
    "Playable loop": "First prove one playable loop with a failure and retry.",
    "Visual prototype": "First prove the look in one controllable scene.",
    "Technical prototype": "First test the riskiest technical assumption with a measurable target."
  },
  "Reports": {
    "Concise": "Summarize changes, test evidence, gaps and the next step briefly.",
    "Explain as we go": "Explain each milestone and test result in beginner-friendly language."
  }
};
const choices = [...document.querySelectorAll('#choices select')];
function customize() {
  const parts = Object.values(options).map((group,i) => group[choices[i].value]);
  parts.push('Preserve my existing answers. Separate my choices from recommendations. Wait for explicit plan approval before building.');
  document.querySelector('#instructions').textContent = parts.join(' ');
  reset();
}
choices.forEach(control => control.addEventListener('change', customize));
document.querySelector('#defaults').addEventListener('click', () => {
  choices.forEach(control => control.selectedIndex = 0);
  customize();
});
customize();
