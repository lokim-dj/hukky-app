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

// 접속한 PC에 맞는 설치 파일을 앞에 둔다. 폰, 태블릿, 모르는 기기는 HTML 그대로 펼쳐서 고른다.
const agent = navigator.userAgentData;
const platform = agent?.platform || navigator.platform;
const mac = /^mac/i.test(platform);
// iPad는 자신을 Mac이라고 알린다. 손가락이 닿는 Mac은 없다.
const mobile = agent?.mobile || /Android|iPhone|iPad|Mobile/.test(navigator.userAgent) || (mac && navigator.maxTouchPoints > 1);
const os = mobile ? null : mac ? 'mac' : /^win/i.test(platform) ? 'windows' : null;
if (os) {
  root.dataset.os = os;
  const files = document.querySelector('.files');
  files.open = true;
  files.querySelector('.pick').after(files.querySelector(`[data-os=${os}]`));
}

for (const link of document.querySelectorAll(
  '.os a[href]:not([href=""])'
)) {
  link.addEventListener('click', () => {
    link.closest('.os').querySelector('.guide').open = true;
  });
}
