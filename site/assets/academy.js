(() => {
  const menu = document.querySelector('.vt-menu');
  const close = () => menu.setAttribute('aria-expanded','false');
  menu.onclick = () => menu.setAttribute('aria-expanded',menu.getAttribute('aria-expanded') !== 'true');
  document.addEventListener('keydown',e => {
    if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){close();menu.focus()}
  });
  document.addEventListener('click',e=>{if(!menu.contains(e.target))close()});
  document.addEventListener('focusin',e=>{if(!e.target.closest('.vt-head'))close()});
  const bar = document.querySelector('.gallery .filters');
  if (!bar) return;
  function filter(){
    const medium = location.hash.slice(1).toLowerCase();
    const selected = [...bar.children].find(a=>a.hash==='#'+medium) || bar.firstElementChild;
    for(const a of bar.children){
      if(a===selected)a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    }
    for(const item of document.querySelectorAll('[data-medium]')){
      item.hidden = selected !== bar.firstElementChild && item.dataset.medium !== medium;
    }
    document.querySelector('#catalog').hidden=medium==='watercolor';
    document.querySelector("#upcoming").hidden=medium==="acrylic";
    document.querySelector(".lead").textContent = ({drawing:"Start with the Kingstown project, or follow along with a drawing video.",acrylic:"Start here to choose your brushes and learn to mix colours.",oil:"Paint a Jamaican landscape in six guided steps.",watercolor:"Our first watercolor lesson is in development."})[medium] || "New to drawing? Start with Kingstown. Choose a medium to see its lessons.";
    document.querySelector('#results').textContent=selected.textContent+' lessons';
    for(const frame of document.querySelectorAll('iframe[data-src]')){
      if(frame.closest('[hidden]')) frame.removeAttribute('src');
      else if(!frame.hasAttribute('src')) frame.src=frame.dataset.src;
    }
  }
  window.addEventListener('hashchange',filter);
  filter();
})();
