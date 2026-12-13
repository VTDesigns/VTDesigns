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
  const featured = document.querySelector('#difference .grid');
  if (featured || bar) loadCourses().catch(() => {
    // Keep the direct directory link available if the hub is offline.
  });
  async function loadCourses(){
    const response = await fetch('/published-courses', {cache:'no-store',credentials:'omit'});
    if(!response.ok) return;
    const tpl = document.createElement('template');
    tpl.innerHTML = await response.text();
    const seen = new Set();
    const origin = 'https://ci-signal.netlify.app';
    const cards = [];
    for (const link of tpl.content.querySelectorAll('a[href]')) {
      const title = link.querySelector('h2,h3')?.textContent.trim();
      if(!title) continue;
      const url = new URL(link.getAttribute('href'),origin+'/ac/');
      if(url.origin!==origin || !/^\/ac\/[a-z0-9_-]+\/?$/i.test(url.pathname) || seen.has(url.pathname)) continue;
      seen.add(url.pathname);
      const paragraphs = [...link.querySelectorAll('p')].map(el=>el.textContent.trim());
      const description = paragraphs.at(-1) || '';
      const medium = (title+' '+paragraphs.join(' ')).match(/\b(acrylics?|oils?|watercolou?rs?|drawing|pencil|sketching)\b/i)?.[0].toLowerCase().replace(/s$/,'').replace('colour','color').replace(/pencil|sketching/,'drawing') || 'other';
      const card = document.createElement('a');
      card.href = url.href;
      card.className = 'tile';
      card.dataset.medium = medium;
      const src = link.querySelector('img')?.getAttribute('src') || link.querySelector('[style*="/ac/img/"]')?.getAttribute('style').match(/(?:https:\/\/ci-signal\.netlify\.app)?\/ac\/img\/[a-z0-9_.-]+/i)?.[0];
      if(src){
        const cover = new URL(src,origin);
        if(cover.origin===origin && cover.pathname.startsWith('/ac/img/')){
          const img = document.createElement('img');
          img.alt=''; img.src=cover.href; card.append(img);
        }
      }
      function add(tag,value){const el=document.createElement(tag); el.textContent=value; card.append(el)}
      const mountain = url.pathname.replace(/\/$/,'')==='/ac/mountain';
      add('small',mountain?'Acrylic · Beginner · 15 minutes · Free':paragraphs[0] || 'Course');
      add('h3',mountain && title==='Mountain'?'Mountain — Painting Green Hills':title);
      const intro=description.split(/Chapters|\n/)[0].trim();
      add('p',mountain?'Paint a blue sky, soft clouds and rolling hills. Use yellow-green to bring a sunlit ridge forward.':intro.length>135?intro.slice(0,135).replace(/\s+\S*$/,'')+'…':intro);
      add('span',mountain?'Watch lesson →':'Open course →');
      cards.push(card);
    }
    if(!cards.length) return;
    if(featured){
      const latest=cards[0];
      const slot=[...featured.children].find(el=>el.dataset.medium===latest.dataset.medium) || featured.children[1];
      slot.replaceWith(latest);
    }else{
      document.querySelector('#catalog').prepend(...cards);
      filter();
    }
  }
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
    document.querySelector('#catalog').hidden=!document.querySelector('#catalog .tile:not([hidden])');
    document.querySelector("#upcoming").hidden=medium==="acrylic";
    document.querySelector(".lead").textContent = ({drawing:"Start with the Kingstown project, or follow along with a drawing video.",acrylic:"Paint along with Vaughn or start with materials and colour mixing.",oil:"Paint a Jamaican landscape in six guided steps.",watercolor:"Explore watercolor lessons and upcoming projects."})[medium] || "New to drawing? Start with Kingstown. Choose a medium to see its lessons.";
    document.querySelector('#results').textContent=selected.textContent+' lessons';
    for(const frame of document.querySelectorAll('iframe[data-src]')){
      if(frame.closest('[hidden]')) frame.removeAttribute('src');
      else if(!frame.hasAttribute('src')) frame.src=frame.dataset.src;
    }
  }
  window.addEventListener('hashchange',filter);
  filter();
})();
