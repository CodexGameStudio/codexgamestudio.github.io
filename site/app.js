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
    "Specialists as needed": "Handle simple tasks directly. Propose parallel specialists only for independent work that shortens delivery or catches a distinct risk. No studio concurrency cap.",
    "One chat": "Work in one chat without delegation.",
    "Departments": "Propose persistent departments for recurring work. Confirm chat creation and assignment permissions.",
    "Hybrid": "Propose departments for ongoing ownership and temporary specialists for independent tasks. Confirm permissions."
  },
  "First goal": {
    "Playable loop": "First prove one playable loop with a failure and retry.",
    "Visual prototype": "First prove the look in one controllable scene.",
    "Technical prototype": "First test the riskiest technical assumption with a measurable target."
  },
  "Reports": {
    "Concise": "Summarize changes, test evidence, gaps and the next step briefly.",
    "Explain as we go": "Explain each milestone and test result in beginner-friendly language."
  },
  "Reasoning": {
    "Match the task": "Keep routine changes direct. Reason deeply about risky design, correctness or repeated failures.",
    "Extra risk review": "Review edge cases and alternatives before high-impact or hard-to-reverse changes.",
    "Follow my settings": "Use my selected reasoning settings without suggesting changes."
  },
  "Fast mode advice": {
    "When it helps": "Suggest Fast only when model response time delays useful work, never to speed up external builds.",
    "During iteration": "Suggest Fast during repeated interactive edits if available and useful.",
    "No suggestions": "Do not suggest speed changes."
  },
  "Playtest evidence": {
    "Playable milestones": "Require a playtest with evidence for playable milestones.",
    "Every verification": "Require a playtest with evidence on every full verification. Use focused checks during iteration."
  }
};
const choices = [...document.querySelectorAll('#choices select')];
function customize() {
  const parts = Object.values(options).map((group,i) => group[choices[i].value]);
  parts.push('Keep my answers. Separate choices from recommendations. Wait for explicit approval before building.');
  document.querySelector('#instructions').textContent = parts.join(' ');
  reset();
}
choices.forEach(control => control.addEventListener('change', customize));
document.querySelector('#defaults').addEventListener('click', () => {
  choices.forEach(control => control.selectedIndex = 0);
  customize();
});
customize();
