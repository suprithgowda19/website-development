const projects = {
  forma: {
    kind: 'Commerce concept',
    title: 'Forma',
    detail: 'A storefront concept for a sculptural lighting collection. The product page brings photography, specifications and checkout together so shoppers can move from discovery to a decision.',
  },
  relay: {
    kind: 'Operations concept',
    title: 'Relay',
    detail: 'An operations dashboard concept that brings orders, customer records and follow-ups into one view. The team can see what needs attention and which updates have already gone out.',
  },
};

const projectDialog = document.getElementById('project-dialog');
for (const control of document.querySelectorAll('[data-project]')) {
  control.addEventListener('click', () => {
    const project = projects[control.dataset.project];
    document.getElementById('project-kind').textContent = project.kind;
    document.getElementById('project-title').textContent = project.title;
    document.getElementById('project-detail').textContent = project.detail;
    projectDialog.showModal();
  });
}
document.querySelector('[data-close-dialog]').addEventListener('click', () => projectDialog.close());

const briefForm = document.getElementById('brief-form');
const briefDialog = document.getElementById('brief-dialog');
const briefOutput = document.getElementById('brief-output');
const briefStatus = document.getElementById('brief-status');
const copyStatus = document.getElementById('copy-status');
const notes = document.getElementById('brief-notes');

notes.addEventListener('input', () => notes.setCustomValidity(''));
briefForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!notes.value.trim()) {
    notes.setCustomValidity('Enter a short description of your project.');
    notes.reportValidity();
    return;
  }
  const fields = new FormData(briefForm);
  briefOutput.value = `Project brief for Twinfold Studio\n\nProject type: ${fields.get('kind')}\n\n${notes.value.trim()}`;
  briefStatus.textContent = 'Brief prepared on this device.';
  copyStatus.textContent = '';
  briefDialog.showModal();
});

document.getElementById('copy-brief').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(briefOutput.value);
    copyStatus.textContent = 'Brief copied.';
  } catch {
    briefOutput.focus();
    briefOutput.select();
    copyStatus.textContent = 'Brief selected. Use your browser’s copy command.';
  }
});

document.getElementById('download-brief').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([briefOutput.value], { type: 'text/plain;charset=utf-8' }));
  const download = document.createElement('a');
  download.href = url;
  download.download = 'twinfold-project-brief.txt';
  download.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  copyStatus.textContent = 'Brief download started.';
});
