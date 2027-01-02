document.documentElement.dataset.theme = 'dark';
document.getElementById('toexport').onclick = () => {
  if (document.getElementById('app').dataset.sheet === '1') document.querySelector('#body .back')?.click();
  else document.getElementById('dl').click();
};
document.getElementById('tosave').onclick = () => window.__app?.saveFile().catch((error) => {
  document.getElementById('msg').textContent = 'The file could not be saved. Try again.';
  console.error(error);
});
await import('../app.js');
