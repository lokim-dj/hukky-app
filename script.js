// 첫 화면의 그림 띠가 다른 탭에서 쉬게 한다. 멈춤과 재생은 home.js가 맡는다.
const root = document.documentElement;
root.classList.add('js');
document.addEventListener('visibilitychange', () => root.classList.toggle('away', document.hidden));
