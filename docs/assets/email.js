(() => {
  const button = document.querySelector('.copy');
  if (!button) return;
  const label = button.querySelector('span');
  const address = button.previousElementSibling;
  let reset;
  button.hidden = false;
  button.addEventListener('click', async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(address.textContent);
      label.textContent = 'Copied';
      button.dataset.copied = '';
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(address);
      label.textContent = 'Address selected';
    }
    reset = setTimeout(() => {
      label.textContent = 'Copy email';
      delete button.dataset.copied;
    }, 2600);
  });
})();
