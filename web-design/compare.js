// Before/after slider: the range input moves the split line
document.querySelectorAll('.compare').forEach((figure) => {
  const range = figure.querySelector('.compare__range');
  const update = () => figure.style.setProperty('--pos', range.value + '%');
  range.addEventListener('input', update);
  update();
});
