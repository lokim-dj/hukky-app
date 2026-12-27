const root = document.documentElement;
root.classList.add('js');

// 멈춤과 재생
const button = document.querySelector('.motion');
button.hidden = false;
button.onclick = () => {
  const paused = root.classList.toggle('paused');
  button.setAttribute('aria-label', paused ? '허키 움직임 다시 재생' : '허키 움직임 멈추기');
};
document.onvisibilitychange = () => root.classList.toggle('away', document.hidden);
