// The first version deliberately counts empty input as zero.
// The revised version divides only by the number of filled grades.
export function average(values, fixed) {
  const filled = values.filter(value => value.trim() !== '' && Number.isFinite(Number(value)));
  const sum = filled.reduce((total, value) => total + Number(value), 0);
  const count = fixed ? filled.length : values.length;
  return count ? sum / count : null;
}
class AverageDemo extends HTMLElement {
  connectedCallback() {
    this.abort = new AbortController();
    const options = { signal: this.abort.signal };
    const q = selector => this.querySelector(selector);
    const inputs = Array.from(this.querySelectorAll('[data-score]'));
    let fixed = false;
    const render = () => {
      const result = average(inputs.map(input => input.value), fixed);
      q('[data-average]').textContent = result === null ? '—' : String(Number(result.toFixed(2)));
      q('[data-version]').textContent = fixed ? '修改后' : '第一版';
      q('[data-request]').hidden = fixed;
      q('[data-feedback]').hidden = !fixed;
    };
    inputs.forEach(input => input.addEventListener('input', render, options));
    q('[data-fix]').addEventListener('click', () => { fixed = true; render(); inputs[0].focus(); }, options);
    q('[data-reset]').addEventListener('click', () => {
      fixed = false;
      inputs.forEach((input, i) => { input.value = ['80', '100', ''][i]; });
      render();
      inputs[0].focus();
    }, options);
    render();
  }
  disconnectedCallback() { this.abort?.abort(); }
}
if (!customElements.get('ai-average-demo')) customElements.define('ai-average-demo', AverageDemo);
